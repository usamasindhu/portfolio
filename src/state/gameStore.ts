"use client";

// Central client-side game state. Phaser scenes read/write via getState() and
// subscribe() (subscribeWithSelector); React components use the hook. A small
// subset (identity, settings, best score, browsable codex) is persisted so the
// experience survives reloads while each scored "run" starts fresh.

import { create } from "zustand";
import { persist, subscribeWithSelector, createJSONStorage } from "zustand/middleware";

import type {
  ChallengeResult,
  GameEvent,
  GameEventType,
  NarratorContext,
  NarratorMessage,
  RoomId,
  UnlockRef,
} from "@/game/types";
import { computeSummary, GUARDED_SECTIONS, TOTAL_TRIALS, type RunSummary } from "@/game/scoring";

export const MAX_HP = 100;
const DAMAGE_ON_FAIL = 34;
const EVENT_LOG_CAP = 60;
const NARRATOR_CAP = 40;

export type GamePhase = "title" | "playing" | "paused" | "finished";

export interface Settings {
  reducedMotion: boolean;
  muted: boolean;
  crt: boolean;
}

export interface ActiveDialog {
  speaker: string;
  lines: string[];
  link?: { url: string; label: string };
}

export interface ActiveChallenge {
  challengeId: string;
  unlocks: UnlockRef;
  speaker: string;
}

export interface BestRecord {
  score: number;
  timeMs: number;
  rank: RunSummary["rank"];
  at: number;
}

export interface Checkpoint {
  /** Elapsed run time (ms) when the trial was cleared. */
  atMs: number;
  /** Unlock key that was cleared, e.g. "project:driver-tracking". */
  label: string;
}

interface RunState {
  startedAt: number | null;
  elapsedMs: number;
  hp: number;
  maxHp: number;
  deaths: number;
  hintsUsed: number;
}

interface PersistedSlice {
  playerName: string;
  settings: Settings;
  best: BestRecord | null;
  /** Union of everything ever unlocked — always browsable via the Codex. */
  codexUnlocked: Record<string, true>;
  hasPlayed: boolean;
}

export interface GameState extends PersistedSlice {
  hydrated: boolean;
  phase: GamePhase;
  /** Bumped to force Phaser to rebuild the world / reposition the player. */
  worldEpoch: number;

  currentRoom: RoomId;
  visitedRooms: RoomId[];
  run: RunState;

  // run-scoped progression
  unlocked: Record<string, true>;
  clearedRooms: RoomId[];
  results: Record<string, ChallengeResult>;
  /** Lightweight "ghost": elapsed timestamp of each trial cleared. */
  checkpoints: Checkpoint[];

  // transient UI
  activeChallenge: ActiveChallenge | null;
  activeDialog: ActiveDialog | null;
  activeCaseStudy: UnlockRef | null;
  leaderboardOpen: boolean;
  summary: RunSummary | null;

  // narrator
  narrator: NarratorMessage[];
  narratorThinking: boolean;
  pendingNarrator: NarratorContext | null;

  events: GameEvent[];

  // ---- actions ----
  setPlayerName: (name: string) => void;
  updateSettings: (partial: Partial<Settings>) => void;

  startRun: () => void;
  pauseRun: () => void;
  resumeRun: () => void;
  finishRun: () => void;
  tick: (dtMs: number) => void;

  travelTo: (room: RoomId) => void;

  openDialog: (dialog: ActiveDialog) => void;
  closeDialog: () => void;
  requestChallenge: (c: ActiveChallenge) => void;
  resolveChallenge: (result: ChallengeResult) => void;
  cancelChallenge: () => void;
  openCaseStudy: (ref: UnlockRef) => void;
  closeCaseStudy: () => void;
  openLeaderboard: () => void;
  closeLeaderboard: () => void;

  recordHint: () => void;

  addNarratorMessage: (msg: NarratorMessage) => void;
  setNarratorThinking: (thinking: boolean) => void;
  clearPendingNarrator: () => void;
}

// ---- helpers ---------------------------------------------------------------

function unlockKey(ref: UnlockRef): string {
  return `${ref.type}:${ref.id}`;
}

const noopStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

function makeEvent(type: GameEventType, extra: Partial<GameEvent> = {}): GameEvent {
  return { type, at: Date.now(), ...extra };
}

function freshRun(): RunState {
  return {
    startedAt: Date.now(),
    elapsedMs: 0,
    hp: MAX_HP,
    maxHp: MAX_HP,
    deaths: 0,
    hintsUsed: 0,
  };
}

/** True when the player should not be able to move (a modal owns focus). */
export function selectInputBlocked(s: GameState): boolean {
  return (
    s.phase !== "playing" ||
    s.activeChallenge !== null ||
    s.activeDialog !== null ||
    s.activeCaseStudy !== null ||
    s.leaderboardOpen ||
    s.summary !== null
  );
}

function buildNarratorContext(
  s: GameState,
  trigger: GameEventType,
  extra: Partial<NarratorContext> = {},
): NarratorContext {
  const scores = Object.values(s.results).map((r) => r.score);
  const avgScore = scores.length
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : undefined;
  return {
    trigger,
    roomId: s.currentRoom,
    playerName: s.playerName || "traveler",
    hp: s.run.hp,
    elapsedMs: s.run.elapsedMs,
    roomsCleared: Object.keys(s.results).length,
    totalRooms: TOTAL_TRIALS,
    deaths: s.run.deaths,
    hintsUsed: s.run.hintsUsed,
    avgScore,
    failStreak: 0,
    ...extra,
  };
}

// ---- store -----------------------------------------------------------------

export const useGameStore = create<GameState>()(
  subscribeWithSelector(
    persist(
      (set, get) => ({
        // persisted defaults
        playerName: "",
        settings: { reducedMotion: false, muted: false, crt: true },
        best: null,
        codexUnlocked: {},
        hasPlayed: false,

        // volatile defaults
        hydrated: false,
        phase: "title",
        worldEpoch: 0,
        currentRoom: "hub",
        visitedRooms: [],
        run: {
          startedAt: null,
          elapsedMs: 0,
          hp: MAX_HP,
          maxHp: MAX_HP,
          deaths: 0,
          hintsUsed: 0,
        },
        unlocked: {},
        clearedRooms: [],
        results: {},
        checkpoints: [],
        activeChallenge: null,
        activeDialog: null,
        activeCaseStudy: null,
        leaderboardOpen: false,
        summary: null,
        narrator: [],
        narratorThinking: false,
        pendingNarrator: null,
        events: [],

        setPlayerName: (name) => set({ playerName: name.slice(0, 24) }),

        updateSettings: (partial) =>
          set((s) => ({ settings: { ...s.settings, ...partial } })),

        startRun: () =>
          set(() => ({
            phase: "playing",
            currentRoom: "hub",
            visitedRooms: ["hub"],
            run: freshRun(),
            unlocked: {},
            clearedRooms: [],
            results: {},
            checkpoints: [],
            activeChallenge: null,
            activeDialog: null,
            activeCaseStudy: null,
            leaderboardOpen: false,
            summary: null,
            narrator: [],
            events: [makeEvent("run:start", { roomId: "hub" })],
            worldEpoch: get().worldEpoch + 1,
            hasPlayed: true,
            pendingNarrator: buildNarratorContext(get(), "run:start"),
          })),

        pauseRun: () => {
          if (get().phase === "playing") set({ phase: "paused" });
        },

        resumeRun: () => {
          if (get().phase === "paused") set({ phase: "playing" });
        },

        finishRun: () => {
          const s = get();
          if (s.phase === "finished") return;
          const summary = computeSummary({
            results: s.results,
            unlocked: s.unlocked,
            elapsedMs: s.run.elapsedMs,
            deaths: s.run.deaths,
            hintsUsed: s.run.hintsUsed,
          });
          const prevBest = s.best;
          const isBest = !prevBest || summary.score > prevBest.score;
          set({
            phase: "finished",
            summary,
            best: isBest
              ? {
                  score: summary.score,
                  timeMs: summary.elapsedMs,
                  rank: summary.rank,
                  at: Date.now(),
                }
              : prevBest,
            events: [...s.events, makeEvent("run:finish", { value: summary.score })].slice(
              -EVENT_LOG_CAP,
            ),
            pendingNarrator: buildNarratorContext(s, "run:finish", {
              lastScore: summary.score,
            }),
          });
        },

        tick: (dtMs) => {
          const s = get();
          if (s.phase !== "playing") return;
          if (selectInputBlocked(s)) return;
          set({ run: { ...s.run, elapsedMs: s.run.elapsedMs + dtMs } });
        },

        travelTo: (room) => {
          const s = get();
          if (room === s.currentRoom && s.visitedRooms.includes(room)) return;
          const firstVisit = !s.visitedRooms.includes(room);
          set({
            currentRoom: room,
            visitedRooms: firstVisit ? [...s.visitedRooms, room] : s.visitedRooms,
            events: [...s.events, makeEvent("room:enter", { roomId: room })].slice(
              -EVENT_LOG_CAP,
            ),
            pendingNarrator: firstVisit
              ? buildNarratorContext(s, "room:enter", { roomId: room })
              : s.pendingNarrator,
          });
        },

        openDialog: (dialog) => set({ activeDialog: dialog }),
        closeDialog: () => set({ activeDialog: null }),

        requestChallenge: (c) =>
          set((s) => ({
            activeChallenge: c,
            events: [
              ...s.events,
              makeEvent("challenge:start", { challengeId: c.challengeId }),
            ].slice(-EVENT_LOG_CAP),
          })),

        resolveChallenge: (result) => {
          const s = get();
          const active = s.activeChallenge;
          if (!active) return;

          if (!result.success) {
            // Failing costs focus (HP). Zero HP = a "death" and respawn at hub.
            const hp = Math.max(0, s.run.hp - DAMAGE_ON_FAIL);
            const down = hp <= 0;
            set({
              activeChallenge: null,
              run: {
                ...s.run,
                hp: down ? MAX_HP : hp,
                deaths: down ? s.run.deaths + 1 : s.run.deaths,
              },
              currentRoom: down ? "hub" : s.currentRoom,
              worldEpoch: down ? s.worldEpoch + 1 : s.worldEpoch,
              events: [
                ...s.events,
                makeEvent("challenge:lose", { challengeId: active.challengeId }),
                ...(down ? [makeEvent("player:down")] : [makeEvent("player:hurt", { value: hp })]),
              ].slice(-EVENT_LOG_CAP),
              pendingNarrator: buildNarratorContext(s, down ? "player:down" : "challenge:lose", {
                challengeId: active.challengeId,
                lastScore: result.score,
              }),
            });
            return;
          }

          // Success: record result, unlock content, mark section cleared,
          // then reveal the case study.
          const key = unlockKey(active.unlocks);
          const isSection =
            active.unlocks.type === "section" &&
            (GUARDED_SECTIONS as readonly string[]).includes(active.unlocks.id);
          const clearedRooms =
            isSection && !s.clearedRooms.includes(active.unlocks.id as RoomId)
              ? [...s.clearedRooms, active.unlocks.id as RoomId]
              : s.clearedRooms;

          set({
            activeChallenge: null,
            results: { ...s.results, [active.challengeId]: result },
            unlocked: { ...s.unlocked, [key]: true },
            codexUnlocked: { ...s.codexUnlocked, [key]: true },
            clearedRooms,
            checkpoints: [...s.checkpoints, { atMs: s.run.elapsedMs, label: key }],
            activeCaseStudy: active.unlocks,
            events: [
              ...s.events,
              makeEvent("challenge:win", { challengeId: active.challengeId, value: result.score }),
              makeEvent("unlock", { detail: key }),
            ].slice(-EVENT_LOG_CAP),
            pendingNarrator: buildNarratorContext(s, "challenge:win", {
              challengeId: active.challengeId,
              lastScore: result.score,
            }),
          });
        },

        cancelChallenge: () => set({ activeChallenge: null }),

        openCaseStudy: (ref) => set({ activeCaseStudy: ref }),
        closeCaseStudy: () => set({ activeCaseStudy: null }),
        openLeaderboard: () => set({ leaderboardOpen: true }),
        closeLeaderboard: () => set({ leaderboardOpen: false }),

        recordHint: () =>
          set((s) => ({
            run: { ...s.run, hintsUsed: s.run.hintsUsed + 1 },
            events: [...s.events, makeEvent("hint:request")].slice(-EVENT_LOG_CAP),
          })),

        addNarratorMessage: (msg) =>
          set((s) => ({ narrator: [...s.narrator, msg].slice(-NARRATOR_CAP) })),
        setNarratorThinking: (thinking) => set({ narratorThinking: thinking }),
        clearPendingNarrator: () => set({ pendingNarrator: null }),
      }),
      {
        name: "portfolio-dungeon-v1",
        version: 1,
        storage: createJSONStorage(() =>
          typeof window !== "undefined"
            ? window.localStorage
            : (noopStorage as unknown as Storage),
        ),
        partialize: (s): PersistedSlice => ({
          playerName: s.playerName,
          settings: s.settings,
          best: s.best,
          codexUnlocked: s.codexUnlocked,
          hasPlayed: s.hasPlayed,
        }),
        onRehydrateStorage: () => (state) => {
          if (state) state.hydrated = true;
        },
      },
    ),
  ),
);

// Ensure hydration flips even when there's nothing persisted yet (fresh visitor).
if (typeof window !== "undefined") {
  Promise.resolve().then(() => {
    if (!useGameStore.getState().hydrated) {
      useGameStore.setState({ hydrated: true });
    }
  });
}

/** Utility used by Phaser to know if an interactable's content is available. */
export function isUnlocked(ref: UnlockRef): boolean {
  return Boolean(useGameStore.getState().unlocked[`${ref.type}:${ref.id}`]);
}

export { unlockKey };
