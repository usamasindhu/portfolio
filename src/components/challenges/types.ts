import type { PartialResult } from "./score";

export interface ChallengeComponentProps<T> {
  challenge: T;
  /** Called once when the player confirms the end of the challenge. */
  onResult: (r: PartialResult) => void;
  /** Notify the run that a hint was consumed (affects run stats + narrator). */
  onHint: () => void;
}
