// Deterministic run scoring, shared by the store, the summary screen, and the
// leaderboard submission payload.

import type { ChallengeResult } from "./types";
import { getChallenge } from "@/content/challenges";
import { projects } from "@/content/projects";

/** Guarded sections (rooms with a clearable guardian challenge). */
export const GUARDED_SECTIONS = ["about", "experience", "skills"] as const;

/** Total number of trials in the dungeon (section guardians + project vaults). */
export const TOTAL_TRIALS = GUARDED_SECTIONS.length + projects.length;

export interface RunSummary {
  score: number;
  elapsedMs: number;
  trialsCleared: number;
  totalTrials: number;
  projectsUnlocked: number;
  sectionsCleared: number;
  deaths: number;
  hintsUsed: number;
  /** Average skill score across completed challenges (0–100). */
  avgSkill: number;
  /** 0–1 completion fraction. */
  completion: number;
  rank: RunRank;
}

export type RunRank = "S" | "A" | "B" | "C" | "D";

export interface ScoreInputs {
  results: Record<string, ChallengeResult>;
  unlocked: Record<string, true>;
  elapsedMs: number;
  deaths: number;
  hintsUsed: number;
}

const CLEAR_BONUS = 180;
const PROJECT_BONUS = 120;
const DEATH_PENALTY = 60;
const HINT_PENALTY = 18;
const TIME_TARGET_SEC = 240; // under 4 min = full time bonus
const TIME_BONUS_MAX = 600;

export function computeSummary(inputs: ScoreInputs): RunSummary {
  const { results, unlocked, elapsedMs, deaths, hintsUsed } = inputs;
  const resultList = Object.values(results).filter((r) => r.success);

  const projectsUnlocked = projects.filter(
    (p) => unlocked[`project:${p.slug}`],
  ).length;
  const sectionsCleared = GUARDED_SECTIONS.filter(
    (s) => unlocked[`section:${s}`],
  ).length;
  const trialsCleared = resultList.length;

  // Skill component: each successful challenge contributes score * difficulty.
  let skillPoints = 0;
  let skillSum = 0;
  for (const r of resultList) {
    const difficulty = getChallenge(r.challengeId)?.difficulty ?? 1;
    skillPoints += r.score * difficulty;
    skillSum += r.score;
  }
  const avgSkill = resultList.length
    ? Math.round(skillSum / resultList.length)
    : 0;

  const elapsedSec = elapsedMs / 1000;
  const timeBonus = Math.max(
    0,
    Math.round(TIME_BONUS_MAX * (1 - Math.min(elapsedSec / TIME_TARGET_SEC, 1))),
  );

  const raw =
    skillPoints +
    sectionsCleared * CLEAR_BONUS +
    projectsUnlocked * PROJECT_BONUS +
    timeBonus -
    deaths * DEATH_PENALTY -
    hintsUsed * HINT_PENALTY;

  const score = Math.max(0, Math.round(raw));
  const completion = TOTAL_TRIALS ? trialsCleared / TOTAL_TRIALS : 0;

  return {
    score,
    elapsedMs,
    trialsCleared,
    totalTrials: TOTAL_TRIALS,
    projectsUnlocked,
    sectionsCleared,
    deaths,
    hintsUsed,
    avgSkill,
    completion,
    rank: rankFor(score, completion),
  };
}

function rankFor(score: number, completion: number): RunRank {
  if (completion >= 0.999 && score >= 2600) return "S";
  if (completion >= 0.75 && score >= 1800) return "A";
  if (completion >= 0.5 && score >= 1100) return "B";
  if (completion >= 0.25) return "C";
  return "D";
}

export function formatTime(ms: number): string {
  const totalSec = Math.floor(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
