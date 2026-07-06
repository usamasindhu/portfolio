"use client";

import { useMemo, useRef, useState } from "react";
import type { TypeSprintChallenge as TChallenge } from "@/game/types";
import type { ChallengeComponentProps } from "./types";
import { scoreFrom } from "./score";
import { useCountdown } from "./useCountdown";
import { ChallengeResultView } from "./ChallengeResultView";

export function TypeSprintChallenge({
  challenge,
  onResult,
}: ChallengeComponentProps<TChallenge>) {
  const [typed, setTyped] = useState("");
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState<null | { success: boolean; score: number }>(null);
  const startRef = useRef(Date.now());
  const mistakesRef = useRef(0);

  const finish = (success: boolean) => {
    if (done) return;
    const timeMs = Date.now() - startRef.current;
    const base = scoreFrom({
      timeMs,
      timeLimitMs: challenge.timeLimitSec ? challenge.timeLimitSec * 1000 : undefined,
      attempts: 1,
      hintsUsed: 0,
    });
    const score = success ? Math.max(15, base - mistakesRef.current * 3) : 0;
    setDone({ success, score });
  };

  const { remainingMs } = useCountdown(challenge.timeLimitSec, () => finish(false));

  const target = challenge.snippet;

  const handleChange = (next: string) => {
    if (done) return;
    if (next.length > typed.length) {
      const idx = next.length - 1;
      if (next[idx] !== target[idx]) {
        mistakesRef.current += 1;
        setMistakes(mistakesRef.current);
      }
    }
    setTyped(next);
    if (next === target) finish(true);
  };

  const chars = useMemo(
    () =>
      target.split("").map((ch, i) => {
        let cls = "text-ink-muted";
        if (i < typed.length) cls = typed[i] === ch ? "text-neon-lime" : "bg-neon-coral/40 text-white";
        else if (i === typed.length) cls = "bg-neon-cyan/40 text-white";
        return (
          <span key={i} className={cls}>
            {ch}
          </span>
        );
      }),
    [target, typed],
  );

  if (done) {
    return (
      <ChallengeResultView
        success={done.success}
        score={done.score}
        note={done.success ? "Clean syntax. The gate accepts you." : "The compiler devoured you."}
        onContinue={() =>
          onResult({
            success: done.success,
            score: done.score,
            timeMs: Date.now() - startRef.current,
            attempts: 1,
            hintsUsed: 0,
          })
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      <p className="font-mono text-sm text-ink-soft">{challenge.prompt}</p>

      <pre className="scroll-slim overflow-x-auto rounded-lg border border-white/10 bg-black/50 p-3 font-mono text-sm leading-relaxed">
        <code>{chars}</code>
      </pre>

      <label className="sr-only" htmlFor="typesprint-input">
        Type the snippet exactly
      </label>
      <textarea
        id="typesprint-input"
        value={typed}
        onChange={(e) => handleChange(e.target.value)}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        rows={2}
        autoFocus
        className="w-full resize-none rounded-lg border border-white/15 bg-black/40 p-3 font-mono text-sm text-ink outline-none focus:border-neon-cyan"
        placeholder="type here…"
      />

      <div className="flex items-center justify-between font-mono text-xs text-ink-muted">
        <span>
          {typed.length}/{target.length} chars · {mistakes} slips
        </span>
        {challenge.timeLimitSec && (
          <span className={remainingMs < 6000 ? "text-neon-coral" : ""}>
            {(remainingMs / 1000).toFixed(1)}s
          </span>
        )}
      </div>
    </div>
  );
}
