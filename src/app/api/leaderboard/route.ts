import { NextResponse } from "next/server";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { listEntries, submitEntry } from "@/lib/leaderboard/repo";
import type { GhostCheckpoint, ScoreSubmission } from "@/lib/leaderboard/types";
import { TOTAL_TRIALS } from "@/game/scoring";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function sanitizeName(raw: unknown): string {
  if (typeof raw !== "string") return "anon-runner";
  const cleaned = raw.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 24);
  return cleaned || "anon-runner";
}

function sanitizeCheckpoints(raw: unknown): GhostCheckpoint[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 24)
    .filter(
      (c): c is GhostCheckpoint =>
        !!c && typeof c.atMs === "number" && typeof c.label === "string",
    )
    .map((c) => ({ atMs: clamp(Math.round(c.atMs), 0, 86_400_000), label: c.label.slice(0, 48) }));
}

function sanitize(body: Record<string, unknown>): ScoreSubmission | null {
  const clientId = typeof body.clientId === "string" ? body.clientId.slice(0, 64) : "";
  if (!clientId) return null;

  const score = clamp(Math.round(Number(body.score) || 0), 0, 20_000);
  const timeMs = clamp(Math.round(Number(body.timeMs) || 0), 0, 86_400_000);
  const trialsCleared = clamp(Math.round(Number(body.trialsCleared) || 0), 0, TOTAL_TRIALS);
  const completion = clamp(Number(body.completion) || 0, 0, 1);
  const deaths = clamp(Math.round(Number(body.deaths) || 0), 0, 999);
  const rank = typeof body.rank === "string" ? body.rank.slice(0, 2) : "D";

  // Light plausibility guard: completion must roughly track cleared trials.
  const expectedCompletion = trialsCleared / TOTAL_TRIALS;
  if (Math.abs(expectedCompletion - completion) > 0.2) return null;

  return {
    clientId,
    name: sanitizeName(body.name),
    score,
    timeMs,
    trialsCleared,
    totalTrials: TOTAL_TRIALS,
    completion,
    deaths,
    rank,
    checkpoints: sanitizeCheckpoints(body.checkpoints),
  };
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const limit = clamp(Number(url.searchParams.get("limit")) || 25, 1, 100);
  const { entries, source } = await listEntries(limit);
  // Trim ghost data from the list payload to keep it light.
  const slim = entries.map(({ checkpoints: _c, ...rest }) => rest);
  return NextResponse.json({ entries: slim, source });
}

export async function POST(req: Request) {
  const ip = clientIp(req);
  const rl = rateLimit(`lb:${ip}`, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { ok: false, error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(Math.ceil(rl.resetInMs / 1000)) } },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "bad_json" }, { status: 400 });
  }

  const submission = sanitize(body);
  if (!submission) {
    return NextResponse.json({ ok: false, error: "invalid_submission" }, { status: 400 });
  }

  const { position, source } = await submitEntry(submission);
  return NextResponse.json({ ok: true, position, source });
}
