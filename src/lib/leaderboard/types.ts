export interface GhostCheckpoint {
  atMs: number;
  label: string;
}

export interface ScoreSubmission {
  name: string;
  score: number;
  timeMs: number;
  rank: string;
  trialsCleared: number;
  totalTrials: number;
  completion: number;
  deaths: number;
  checkpoints: GhostCheckpoint[];
  /** Anonymous client id used to de-duplicate (keep best per client). */
  clientId: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  timeMs: number;
  rank: string;
  trialsCleared: number;
  completion: number;
  deaths: number;
  createdAt: string;
  checkpoints?: GhostCheckpoint[];
}

export type PersistenceSource = "supabase" | "memory";

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
  source: PersistenceSource;
}

export interface SubmitResponse {
  ok: boolean;
  position?: number;
  source: PersistenceSource;
  error?: string;
}
