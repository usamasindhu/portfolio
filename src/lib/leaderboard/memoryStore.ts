import type { LeaderboardEntry, ScoreSubmission } from "./types";

// In-memory leaderboard used when Supabase is not configured. Persists for the
// lifetime of the server process (resets on redeploy / cold start) — perfect for
// local dev and zero-config demos, transparent about being non-durable.

const MAX_ENTRIES = 200;

declare global {
  var __dungeonLeaderboard: LeaderboardEntry[] | undefined;
}

function store(): LeaderboardEntry[] {
  if (!globalThis.__dungeonLeaderboard) globalThis.__dungeonLeaderboard = [];
  return globalThis.__dungeonLeaderboard;
}

export function memoryList(limit: number): LeaderboardEntry[] {
  return [...store()]
    .sort((a, b) => b.score - a.score || a.timeMs - b.timeMs)
    .slice(0, limit);
}

export function memoryInsert(entry: ScoreSubmission): { position: number } {
  const rows = store();
  // Keep only the best entry per client id.
  const existingIdx = rows.findIndex((r) => r.id === entry.clientId);
  const row: LeaderboardEntry = {
    id: entry.clientId,
    name: entry.name,
    score: entry.score,
    timeMs: entry.timeMs,
    rank: entry.rank,
    trialsCleared: entry.trialsCleared,
    completion: entry.completion,
    deaths: entry.deaths,
    createdAt: new Date().toISOString(),
    checkpoints: entry.checkpoints,
  };

  if (existingIdx >= 0) {
    if (entry.score > rows[existingIdx].score) rows[existingIdx] = row;
  } else {
    rows.push(row);
  }

  // Trim to cap by score.
  rows.sort((a, b) => b.score - a.score || a.timeMs - b.timeMs);
  if (rows.length > MAX_ENTRIES) rows.length = MAX_ENTRIES;

  const position = rows.findIndex((r) => r.id === entry.clientId) + 1;
  return { position };
}

export function memoryGetById(id: string): LeaderboardEntry | undefined {
  return store().find((r) => r.id === id);
}
