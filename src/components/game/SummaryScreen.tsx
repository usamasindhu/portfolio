"use client";

import { useState } from "react";
import { useGameStore } from "@/state/gameStore";
import { formatTime, type RunRank } from "@/game/scoring";
import { submitScore } from "@/lib/leaderboard/client";
import { getClientId } from "@/lib/clientId";
import { ModalShell } from "./ModalShell";

const RANK_COLOR: Record<RunRank, string> = {
  S: "#ffd166",
  A: "#7cfc00",
  B: "#00d4ff",
  C: "#7c3aed",
  D: "#ff6b6b",
};

type SubmitState = "idle" | "submitting" | "done" | "error";

export function SummaryScreen() {
  const phase = useGameStore((s) => s.phase);
  const summary = useGameStore((s) => s.summary);
  const playerName = useGameStore((s) => s.playerName);
  const checkpoints = useGameStore((s) => s.checkpoints);
  const startRun = useGameStore((s) => s.startRun);
  const openLeaderboard = useGameStore((s) => s.openLeaderboard);

  const [state, setState] = useState<SubmitState>("idle");
  const [position, setPosition] = useState<number | null>(null);
  const [source, setSource] = useState<string>("");

  if (phase !== "finished" || !summary) return null;

  const rankColor = RANK_COLOR[summary.rank];

  const handleSubmit = async () => {
    setState("submitting");
    const res = await submitScore({
      clientId: getClientId(),
      name: playerName || "anon-runner",
      score: summary.score,
      timeMs: summary.elapsedMs,
      rank: summary.rank,
      trialsCleared: summary.trialsCleared,
      totalTrials: summary.totalTrials,
      completion: summary.completion,
      deaths: summary.deaths,
      checkpoints,
    });
    if (res.ok) {
      setState("done");
      setPosition(res.position ?? null);
      setSource(res.source);
    } else {
      setState("error");
    }
  };

  return (
    <ModalShell size="md" accent={rankColor}>
      <div className="text-center">
        <div className="font-mono text-[11px] uppercase tracking-[0.3em] text-ink-muted">
          Run Complete
        </div>

        <div
          className="mx-auto mt-2 flex h-24 w-24 items-center justify-center rounded-2xl border-2 font-display text-6xl font-black neon-text"
          style={{ borderColor: rankColor, color: rankColor }}
        >
          {summary.rank}
        </div>

        <div className="mt-3 font-display text-3xl font-bold text-white">
          {summary.score.toLocaleString()}{" "}
          <span className="text-base font-normal text-ink-muted">pts</span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 text-left sm:grid-cols-3">
          <Stat label="Time" value={formatTime(summary.elapsedMs)} />
          <Stat label="Trials" value={`${summary.trialsCleared}/${summary.totalTrials}`} />
          <Stat label="Completion" value={`${Math.round(summary.completion * 100)}%`} />
          <Stat label="Avg skill" value={`${summary.avgSkill}/100`} />
          <Stat label="Projects" value={String(summary.projectsUnlocked)} />
          <Stat label="Downs" value={String(summary.deaths)} />
        </div>

        <div className="mt-6 flex flex-col gap-2">
          {state === "done" ? (
            <div className="panel px-4 py-3 font-mono text-sm text-neon-lime">
              Recorded in the Hall of Records
              {position ? ` · rank #${position}` : ""}
              {source === "memory" && (
                <span className="ml-1 block text-[10px] text-ink-muted">
                  (local demo store — configure Supabase for a durable leaderboard)
                </span>
              )}
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-primary justify-center py-2.5"
              onClick={handleSubmit}
              disabled={state === "submitting"}
            >
              {state === "submitting" ? "Submitting…" : "Submit to the Hall of Records"}
            </button>
          )}
          {state === "error" && (
            <div className="font-mono text-xs text-neon-coral">
              Submission failed. You can still race the leaderboard.
            </div>
          )}

          <div className="flex gap-2">
            <button type="button" className="btn flex-1 justify-center" onClick={openLeaderboard}>
              Hall of Records
            </button>
            <button
              type="button"
              className="btn flex-1 justify-center"
              onClick={() => {
                setState("idle");
                setPosition(null);
                startRun();
              }}
            >
              Run again
            </button>
          </div>
        </div>
      </div>
    </ModalShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="panel px-3 py-2">
      <div className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
        {label}
      </div>
      <div className="font-display text-lg font-bold text-ink">{value}</div>
    </div>
  );
}
