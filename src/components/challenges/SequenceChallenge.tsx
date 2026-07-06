"use client";

import { useRef, useState } from "react";
import type { SequenceChallenge as TChallenge } from "@/game/types";
import type { ChallengeComponentProps } from "./types";
import { scoreFrom } from "./score";
import { ChallengeResultView } from "./ChallengeResultView";

function shuffledIndices(n: number): number[] {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let attempt = 0; attempt < 12; attempt++) {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    if (arr.some((v, i) => v !== i)) break;
  }
  return arr;
}

export function SequenceChallenge({
  challenge,
  onResult,
  onHint,
}: ChallengeComponentProps<TChallenge>) {
  const n = challenge.steps.length;
  const [order, setOrder] = useState<number[]>(() => shuffledIndices(n));
  const [attempts, setAttempts] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showWrong, setShowWrong] = useState(false);
  const [done, setDone] = useState<null | { success: boolean; score: number }>(null);
  const startRef = useRef(Date.now());

  const move = (pos: number, dir: -1 | 1) => {
    const target = pos + dir;
    if (target < 0 || target >= n) return;
    setShowWrong(false);
    setOrder((prev) => {
      const next = [...prev];
      [next[pos], next[target]] = [next[target], next[pos]];
      return next;
    });
  };

  const submit = () => {
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    const correct = order.every((v, i) => v === i);
    if (correct) {
      const score = scoreFrom({
        timeMs: Date.now() - startRef.current,
        attempts: nextAttempts,
        hintsUsed,
      });
      setDone({ success: true, score });
    } else {
      setShowWrong(true);
    }
  };

  const takeHint = () => {
    if (done) return;
    setOrder((prev) => {
      const misplaced = prev.findIndex((v, i) => v !== i);
      if (misplaced === -1) return prev;
      const holder = prev.indexOf(misplaced); // where the correct item currently sits
      const next = [...prev];
      [next[misplaced], next[holder]] = [next[holder], next[misplaced]];
      return next;
    });
    setHintsUsed((h) => h + 1);
    setShowWrong(false);
    onHint();
  };

  if (done) {
    return (
      <ChallengeResultView
        success={done.success}
        score={done.score}
        note={challenge.successNote}
        onContinue={() =>
          onResult({
            success: true,
            score: done.score,
            timeMs: Date.now() - startRef.current,
            attempts: Math.max(1, attempts),
            hintsUsed,
          })
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="font-mono text-sm text-ink-soft">{challenge.prompt}</p>

      <ol className="space-y-2">
        {order.map((stepIdx, pos) => {
          const inPlace = stepIdx === pos;
          return (
            <li
              key={stepIdx}
              className={[
                "panel flex items-center gap-3 px-3 py-2",
                showWrong ? (inPlace ? "border-neon-lime/60" : "border-neon-coral/50") : "",
              ].join(" ")}
            >
              <span className="w-6 shrink-0 text-center font-mono text-xs text-ink-muted">
                {pos + 1}
              </span>
              <span className="flex-1 font-mono text-sm text-ink">{challenge.steps[stepIdx]}</span>
              <div className="flex flex-col gap-0.5">
                <button
                  type="button"
                  aria-label={`Move step ${pos + 1} up`}
                  className="rounded border border-white/10 px-2 text-xs text-ink-soft hover:text-neon-cyan disabled:opacity-30"
                  onClick={() => move(pos, -1)}
                  disabled={pos === 0}
                >
                  ▲
                </button>
                <button
                  type="button"
                  aria-label={`Move step ${pos + 1} down`}
                  className="rounded border border-white/10 px-2 text-xs text-ink-soft hover:text-neon-cyan disabled:opacity-30"
                  onClick={() => move(pos, 1)}
                  disabled={pos === n - 1}
                >
                  ▼
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="flex items-center justify-between gap-3 font-mono text-xs text-ink-muted">
        <span>
          attempts {attempts}
          {showWrong && <span className="ml-2 text-neon-coral">order not right yet</span>}
        </span>
        <div className="flex gap-2">
          <button type="button" className="btn py-1 text-xs" onClick={takeHint}>
            Hint (−score)
          </button>
          <button type="button" className="btn btn-primary py-1 text-xs" onClick={submit}>
            Lock in order
          </button>
        </div>
      </div>
    </div>
  );
}
