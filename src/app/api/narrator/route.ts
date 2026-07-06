import { NextResponse } from "next/server";
import { rateLimit, clientIp } from "@/lib/rateLimit";
import { generateNarration, fallbackNarration } from "@/lib/llm/narrator";
import type { GameEventType, NarratorContext } from "@/game/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const VALID_TRIGGERS: GameEventType[] = [
  "run:start",
  "run:finish",
  "room:enter",
  "room:clear",
  "interact",
  "challenge:start",
  "challenge:win",
  "challenge:lose",
  "hint:request",
  "player:hurt",
  "player:down",
  "unlock",
];

const num = (v: unknown, fallback = 0) => (typeof v === "number" && isFinite(v) ? v : fallback);
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

function coerce(body: Record<string, unknown>): NarratorContext | null {
  const trigger = body.trigger as GameEventType;
  if (!VALID_TRIGGERS.includes(trigger)) return null;
  return {
    trigger,
    roomId: typeof body.roomId === "string" ? (body.roomId as NarratorContext["roomId"]) : undefined,
    challengeId: typeof body.challengeId === "string" ? body.challengeId.slice(0, 48) : undefined,
    playerName:
      typeof body.playerName === "string"
        ? body.playerName.replace(/[\u0000-\u001f<>]/g, "").slice(0, 24) || "traveler"
        : "traveler",
    hp: clamp(num(body.hp, 100), 0, 100),
    elapsedMs: clamp(num(body.elapsedMs), 0, 86_400_000),
    roomsCleared: clamp(num(body.roomsCleared), 0, 99),
    totalRooms: clamp(num(body.totalRooms, 9), 1, 99),
    deaths: clamp(num(body.deaths), 0, 999),
    hintsUsed: clamp(num(body.hintsUsed), 0, 999),
    lastScore: body.lastScore != null ? clamp(num(body.lastScore), 0, 100) : undefined,
    avgScore: body.avgScore != null ? clamp(num(body.avgScore), 0, 100) : undefined,
    failStreak: clamp(num(body.failStreak), 0, 99),
    detail: typeof body.detail === "string" ? body.detail.slice(0, 80) : undefined,
  };
}

export async function POST(req: Request) {
  const ip = clientIp(req);
  const limitPerMin = Number(process.env.NARRATOR_RATE_LIMIT_PER_MIN) || 20;
  const rl = rateLimit(`narrator:${ip}`, limitPerMin, 60_000);

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }

  const ctx = coerce(body);
  if (!ctx) return NextResponse.json({ error: "invalid_context" }, { status: 400 });

  // When rate-limited, still return an in-character (fallback) line so the game
  // never shows an error to the player.
  if (!rl.allowed) {
    return NextResponse.json(fallbackNarration(ctx));
  }

  const narration = await generateNarration(ctx);
  return NextResponse.json(narration);
}
