"use client";

import { useRef, useState } from "react";
import type { BugHuntChallenge as TChallenge } from "@/game/types";
import type { ChallengeComponentProps } from "./types";
import { scoreFrom } from "./score";
import { useCountdown } from "./useCountdown";
import { ChallengeResultView } from "./ChallengeResultView";

const MAX_GUESSES = 3;

export function BugHuntChallenge({
  challenge,
  onResult,
  onHint,
}: ChallengeComponentProps<TChallenge>) {
  const [ruledOut, setRuledOut] = useState<Set<number>>(new Set());
  const [eliminated, setEliminated] = useState<Set<number>>(new Set());
  const [guesses, setGuesses] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [done, setDone] = useState<null | { success: boolean; score: number }>(null);
  const startRef = useRef(Date.now());

  const finish = (success: boolean, attempts: number, hints: number) => {
    if (done) return;
    const timeMs = Date.now() - startRef.current;
    const score = success
      ? scoreFrom({
          timeMs,
          timeLimitMs: challenge.timeLimitSec ? challenge.timeLimitSec * 1000 : undefined,
          attempts: Math.max(1, attempts),
          hintsUsed: hints,
        })
      : 0;
    setDone({ success, score });
  };

  useCountdown(challenge.timeLimitSec, () => finish(false, guesses + 1, hintsUsed));

  const guess = (line: number) => {
    if (done || ruledOut.has(line) || eliminated.has(line)) return;
    const nextGuesses = guesses + 1;
    if (line === challenge.buggyLine) {
      finish(true, nextGuesses, hintsUsed);
      return;
    }
    setGuesses(nextGuesses);
    setRuledOut((s) => new Set(s).add(line));
    if (nextGuesses >= MAX_GUESSES) finish(false, nextGuesses, hintsUsed);
  };

  const takeHint = () => {
    if (done) return;
    const safe = challenge.code
      .map((_, i) => i)
      .filter(
        (i) => i !== challenge.buggyLine && !ruledOut.has(i) && !eliminated.has(i),
      );
    if (safe.length <= 1) return; // keep at least one decoy
    const pick = safe[Math.floor(Math.random() * safe.length)];
    setEliminated((s) => new Set(s).add(pick));
    setHintsUsed((h) => h + 1);
    onHint();
  };

  if (done) {
    return (
      <ChallengeResultView
        success={done.success}
        score={done.score}
        explanation={challenge.explanation}
        note={done.success ? undefined : "The bug slipped away — for now."}
        onContinue={() =>
          onResult({
            success: done.success,
            score: done.score,
            timeMs: Date.now() - startRef.current,
            attempts: Math.max(1, guesses + (done.success ? 1 : 0)),
            hintsUsed,
          })
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="font-mono text-sm text-ink-soft">{challenge.prompt}</p>

      <div className="scroll-slim overflow-x-auto rounded-lg border border-white/10 bg-black/60">
        <ul className="min-w-full font-mono text-[13px]">
          {challenge.code.map((line, i) => {
            const isRuled = ruledOut.has(i);
            const isElim = eliminated.has(i);
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => guess(i)}
                  disabled={isRuled || isElim}
                  className={[
                    "flex w-full items-start gap-3 px-3 py-1 text-left transition",
                    isRuled ? "bg-neon-coral/15 opacity-60" : "",
                    isElim ? "opacity-25" : "",
                    !isRuled && !isElim ? "hover:bg-neon-cyan/10" : "",
                  ].join(" ")}
                >
                  <span className="w-6 shrink-0 select-none text-right text-ink-muted">
                    {i + 1}
                  </span>
                  <span className="whitespace-pre text-ink">{line || " "}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="flex items-center justify-between gap-3 font-mono text-xs text-ink-muted">
        <span>
          guesses {guesses}/{MAX_GUESSES}
        </span>
        <button type="button" className="btn py-1 text-xs" onClick={takeHint}>
          Use a hint (−score)
        </button>
      </div>
    </div>
  );
}
