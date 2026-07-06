export interface ScoreOpts {
  timeMs: number;
  timeLimitMs?: number;
  attempts: number;
  hintsUsed: number;
}

/** Maps performance to a 0–100 challenge score used for run scoring. */
export function scoreFrom({ timeMs, timeLimitMs, attempts, hintsUsed }: ScoreOpts): number {
  let s = 100;
  s -= Math.max(0, attempts - 1) * 18;
  s -= hintsUsed * 12;
  if (timeLimitMs && timeLimitMs > 0) {
    const frac = Math.min(timeMs / timeLimitMs, 1);
    s -= Math.round(frac * 25);
  }
  return Math.max(15, Math.min(100, Math.round(s)));
}

/** Result payload shape produced by every challenge component. */
export interface PartialResult {
  success: boolean;
  score: number;
  timeMs: number;
  attempts: number;
  hintsUsed: number;
}
