"use client";

import { useRef, useState } from "react";
import type { QuizChallenge as TChallenge } from "@/game/types";
import type { ChallengeComponentProps } from "./types";
import { scoreFrom } from "./score";
import { ChallengeResultView } from "./ChallengeResultView";

const MAX_WRONG = 2;

export function QuizChallenge({ challenge, onResult, onHint }: ChallengeComponentProps<TChallenge>) {
  const [wrong, setWrong] = useState<Set<number>>(new Set());
  const [removed, setRemoved] = useState<Set<number>>(new Set());
  const [hintsUsed, setHintsUsed] = useState(0);
  const [done, setDone] = useState<null | { success: boolean; score: number }>(null);
  const startRef = useRef(Date.now());

  const pick = (i: number) => {
    if (done || wrong.has(i) || removed.has(i)) return;
    if (i === challenge.answerIndex) {
      const attempts = wrong.size + 1;
      const score = scoreFrom({
        timeMs: Date.now() - startRef.current,
        attempts,
        hintsUsed,
      });
      setDone({ success: true, score });
    } else {
      const next = new Set(wrong).add(i);
      setWrong(next);
      if (next.size >= MAX_WRONG) setDone({ success: false, score: 0 });
    }
  };

  const takeHint = () => {
    if (done) return;
    const candidates = challenge.options
      .map((_, i) => i)
      .filter((i) => i !== challenge.answerIndex && !wrong.has(i) && !removed.has(i));
    if (candidates.length <= 1) return;
    const drop = candidates[Math.floor(Math.random() * candidates.length)];
    setRemoved((s) => new Set(s).add(drop));
    setHintsUsed((h) => h + 1);
    onHint();
  };

  if (done) {
    return (
      <ChallengeResultView
        success={done.success}
        score={done.score}
        explanation={challenge.explanation}
        note={done.success ? undefined : "The Oracle keeps its secret."}
        onContinue={() =>
          onResult({
            success: done.success,
            score: done.score,
            timeMs: Date.now() - startRef.current,
            attempts: Math.max(1, wrong.size + (done.success ? 1 : 0)),
            hintsUsed,
          })
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="font-mono text-sm text-ink-soft">{challenge.prompt}</p>
      <p className="font-display text-base text-ink">{challenge.question}</p>

      <div className="grid gap-2">
        {challenge.options.map((opt, i) => {
          const isWrong = wrong.has(i);
          const isRemoved = removed.has(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => pick(i)}
              disabled={isWrong || isRemoved}
              className={[
                "panel px-4 py-2.5 text-left font-mono text-sm transition",
                isWrong ? "border-neon-coral/60 text-neon-coral line-through" : "",
                isRemoved ? "opacity-25 line-through" : "hover:border-neon-cyan/60",
              ].join(" ")}
            >
              <span className="mr-2 text-ink-muted">{String.fromCharCode(65 + i)}.</span>
              {opt}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 font-mono text-xs text-ink-muted">
        <span>
          wrong {wrong.size}/{MAX_WRONG}
        </span>
        <button type="button" className="btn py-1 text-xs" onClick={takeHint}>
          Remove a wrong answer (−score)
        </button>
      </div>
    </div>
  );
}
