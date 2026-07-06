// -----------------------------------------------------------------------------
// Core domain + game types shared across Phaser scenes, the Zustand store,
// React UI, and the content layer.
// -----------------------------------------------------------------------------

export type RoomId =
  | "hub"
  | "about"
  | "experience"
  | "skills"
  | "projects"
  | "contact";

export const ROOM_ORDER: RoomId[] = [
  "hub",
  "about",
  "experience",
  "skills",
  "projects",
  "contact",
];

export type AccentColor = "cyan" | "purple" | "coral" | "lime" | "gold";

// ------------------------------- Unlocks -------------------------------------

/** A reference to a piece of portfolio content that a challenge unlocks. */
export interface UnlockRef {
  /** "section" = a zone's case study; "project" = a single project case study. */
  type: "section" | "project";
  id: string;
}

// ------------------------------- Challenges ----------------------------------

export type ChallengeKind =
  | "bug-hunt"
  | "stack-match"
  | "type-sprint"
  | "sequence"
  | "quiz";

interface ChallengeCommon {
  id: string;
  kind: ChallengeKind;
  title: string;
  /** Short flavour line shown by the guardian/boss before the challenge. */
  prompt: string;
  difficulty: 1 | 2 | 3;
  /** Seconds allowed. Omitted = untimed (still measured for scoring). */
  timeLimitSec?: number;
  /** Narrator taunt used while the challenge is active. */
  taunt?: string;
}

/** Pick the single buggy line out of a short code snippet. */
export interface BugHuntChallenge extends ChallengeCommon {
  kind: "bug-hunt";
  language: string;
  code: string[];
  buggyLine: number;
  explanation: string;
}

/** Concentration-style memory match of technologies. */
export interface StackMatchChallenge extends ChallengeCommon {
  kind: "stack-match";
  /** Distinct technology tokens; each becomes a matching pair. */
  tokens: string[];
}

/** Type a code snippet quickly and accurately. */
export interface TypeSprintChallenge extends ChallengeCommon {
  kind: "type-sprint";
  language: string;
  snippet: string;
}

/** Arrange steps into the correct order. */
export interface SequenceChallenge extends ChallengeCommon {
  kind: "sequence";
  /** Steps in CORRECT order. The UI shuffles them for play. */
  steps: string[];
  successNote?: string;
}

/** Multiple-choice question. */
export interface QuizChallenge extends ChallengeCommon {
  kind: "quiz";
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export type Challenge =
  | BugHuntChallenge
  | StackMatchChallenge
  | TypeSprintChallenge
  | SequenceChallenge
  | QuizChallenge;

/** Result emitted by a challenge component when the player finishes. */
export interface ChallengeResult {
  challengeId: string;
  success: boolean;
  /** 0–100 skill score used for run scoring + narrator context. */
  score: number;
  timeMs: number;
  attempts: number;
  hintsUsed: number;
}

// ------------------------------ Interactables --------------------------------

export type InteractableType =
  | "door"
  | "npc"
  | "terminal"
  | "chest"
  | "shrine"
  | "boss"
  | "exit";

export type InteractAction =
  | { kind: "travel"; target: RoomId }
  | { kind: "dialog"; speaker: string; lines: string[] }
  | { kind: "challenge"; challengeId: string; unlocks: UnlockRef; speaker: string }
  | { kind: "reveal"; unlock: UnlockRef; speaker: string; lines: string[] }
  | { kind: "link"; url: string; label: string }
  | { kind: "leaderboard" }
  | { kind: "finish" };

export interface Interactable {
  id: string;
  type: InteractableType;
  /** Grid coordinates within the room (tile units). */
  gx: number;
  gy: number;
  label: string;
  accent?: AccentColor;
  action: InteractAction;
  /** If set, this interactable is hidden until the ref is unlocked. */
  requires?: UnlockRef;
}

// ------------------------------- Rooms ---------------------------------------

export interface RoomDef {
  id: RoomId;
  name: string;
  subtitle: string;
  accent: AccentColor;
  /** Interior size in tiles (walls are generated around the rectangle). */
  cols: number;
  rows: number;
  /** Player spawn in grid coordinates. */
  spawn: { gx: number; gy: number };
  interactables: Interactable[];
  /** Narrator lines spoken on first entry. */
  introLines: string[];
  /** True for the hub / non-combat rooms. */
  safe?: boolean;
}

// ------------------------------ Gameplay events ------------------------------

export type GameEventType =
  | "run:start"
  | "run:finish"
  | "room:enter"
  | "room:clear"
  | "interact"
  | "challenge:start"
  | "challenge:win"
  | "challenge:lose"
  | "hint:request"
  | "player:hurt"
  | "player:down"
  | "unlock";

export interface GameEvent {
  type: GameEventType;
  at: number;
  roomId?: RoomId;
  challengeId?: string;
  detail?: string;
  /** Arbitrary numeric payload (score, time, hp...). */
  value?: number;
}

// ------------------------------ Narrator -------------------------------------

export type NarratorMood = "calm" | "smug" | "impressed" | "menacing" | "hint";

export interface NarratorMessage {
  id: string;
  text: string;
  mood: NarratorMood;
  at: number;
  /** True when produced by the live LLM, false when produced by fallback. */
  live: boolean;
}

/** Compact snapshot of player behaviour sent to the narrator API. */
export interface NarratorContext {
  trigger: GameEventType;
  roomId?: RoomId;
  challengeId?: string;
  playerName: string;
  hp: number;
  elapsedMs: number;
  roomsCleared: number;
  totalRooms: number;
  deaths: number;
  hintsUsed: number;
  lastScore?: number;
  avgScore?: number;
  failStreak: number;
  detail?: string;
}
