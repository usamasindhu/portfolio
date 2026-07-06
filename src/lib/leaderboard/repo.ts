import { getServerSupabase } from "@/lib/supabase/server";
import { memoryList, memoryInsert, memoryGetById } from "./memoryStore";
import type {
  GhostCheckpoint,
  LeaderboardEntry,
  PersistenceSource,
  ScoreSubmission,
} from "./types";

const TABLE = "leaderboard_entries";

interface Row {
  id: string;
  name: string;
  score: number;
  time_ms: number;
  rank: string;
  trials_cleared: number;
  completion: number;
  deaths: number;
  created_at: string;
  checkpoints: GhostCheckpoint[] | null;
}

function mapRow(r: Row): LeaderboardEntry {
  return {
    id: r.id,
    name: r.name,
    score: r.score,
    timeMs: r.time_ms,
    rank: r.rank,
    trialsCleared: r.trials_cleared,
    completion: r.completion,
    deaths: r.deaths,
    createdAt: r.created_at,
    checkpoints: r.checkpoints ?? undefined,
  };
}

export async function listEntries(
  limit: number,
): Promise<{ entries: LeaderboardEntry[]; source: PersistenceSource }> {
  const sb = getServerSupabase();
  if (!sb) return { entries: memoryList(limit), source: "memory" };

  const { data, error } = await sb
    .from(TABLE)
    .select("*")
    .order("score", { ascending: false })
    .order("time_ms", { ascending: true })
    .limit(limit);

  if (error || !data) {
    console.error("[leaderboard] list failed, falling back to memory:", error?.message);
    return { entries: memoryList(limit), source: "memory" };
  }
  return { entries: (data as Row[]).map(mapRow), source: "supabase" };
}

export async function submitEntry(
  entry: ScoreSubmission,
): Promise<{ position?: number; source: PersistenceSource }> {
  const sb = getServerSupabase();
  if (!sb) return { ...memoryInsert(entry), source: "memory" };

  // Keep the best score per client id.
  const { data: existing } = await sb
    .from(TABLE)
    .select("score")
    .eq("id", entry.clientId)
    .maybeSingle();

  const shouldWrite = !existing || entry.score > (existing as { score: number }).score;
  if (shouldWrite) {
    const { error } = await sb.from(TABLE).upsert(
      {
        id: entry.clientId,
        name: entry.name,
        score: entry.score,
        time_ms: entry.timeMs,
        rank: entry.rank,
        trials_cleared: entry.trialsCleared,
        completion: entry.completion,
        deaths: entry.deaths,
        checkpoints: entry.checkpoints,
        created_at: new Date().toISOString(),
      },
      { onConflict: "id" },
    );
    if (error) {
      console.error("[leaderboard] upsert failed, falling back to memory:", error.message);
      return { ...memoryInsert(entry), source: "memory" };
    }
  }

  // Compute position by counting higher scores.
  const { count } = await sb
    .from(TABLE)
    .select("id", { count: "exact", head: true })
    .gt("score", entry.score);
  return { position: (count ?? 0) + 1, source: "supabase" };
}

export async function getGhost(id: string): Promise<GhostCheckpoint[] | null> {
  const sb = getServerSupabase();
  if (!sb) return memoryGetById(id)?.checkpoints ?? null;

  const { data, error } = await sb
    .from(TABLE)
    .select("checkpoints")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return (data as { checkpoints: GhostCheckpoint[] | null }).checkpoints ?? null;
}
