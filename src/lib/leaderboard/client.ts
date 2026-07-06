"use client";

import type {
  GhostCheckpoint,
  LeaderboardEntry,
  PersistenceSource,
  ScoreSubmission,
  SubmitResponse,
} from "./types";

export async function fetchLeaderboard(
  limit = 25,
): Promise<{ entries: LeaderboardEntry[]; source: PersistenceSource }> {
  const res = await fetch(`/api/leaderboard?limit=${limit}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`leaderboard fetch failed: ${res.status}`);
  return (await res.json()) as { entries: LeaderboardEntry[]; source: PersistenceSource };
}

export async function submitScore(payload: ScoreSubmission): Promise<SubmitResponse> {
  const res = await fetch("/api/leaderboard", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await res.json().catch(() => ({}))) as SubmitResponse;
  if (!res.ok) {
    return { ok: false, source: "memory", error: data.error ?? `http_${res.status}` };
  }
  return data;
}

export async function fetchGhost(id: string): Promise<GhostCheckpoint[]> {
  const res = await fetch(`/api/ghosts?id=${encodeURIComponent(id)}`, { cache: "no-store" });
  if (!res.ok) return [];
  const data = (await res.json()) as { checkpoints: GhostCheckpoint[] };
  return data.checkpoints ?? [];
}
