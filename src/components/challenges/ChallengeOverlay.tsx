"use client";

import { useGameStore } from "@/state/gameStore";
import { getChallenge } from "@/content/challenges";
import { gameBus } from "@/game/bus";
import { ModalShell } from "@/components/game/ModalShell";
import type { PartialResult } from "./score";

import { TypeSprintChallenge } from "./TypeSprintChallenge";
import { BugHuntChallenge } from "./BugHuntChallenge";
import { SequenceChallenge } from "./SequenceChallenge";
import { QuizChallenge } from "./QuizChallenge";
import { StackMatchChallenge } from "./StackMatchChallenge";

const ACCENT = "#ff6b6b";

export function ChallengeOverlay() {
  const active = useGameStore((s) => s.activeChallenge);
  const resolveChallenge = useGameStore((s) => s.resolveChallenge);
  const cancelChallenge = useGameStore((s) => s.cancelChallenge);
  const recordHint = useGameStore((s) => s.recordHint);

  if (!active) return null;
  const challenge = getChallenge(active.challengeId);
  if (!challenge) return null;

  const handleResult = (r: PartialResult) => {
    gameBus.emit("sfx", { name: r.success ? "win" : "lose" });
    if (r.success) gameBus.emit("shake", { intensity: 0.004 });
    resolveChallenge({ challengeId: active.challengeId, ...r });
  };

  const props = { onResult: handleResult, onHint: recordHint };

  return (
    <ModalShell
      title={challenge.title}
      accent={ACCENT}
      size="md"
      onClose={cancelChallenge}
      closeOnBackdrop={false}
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="tag" style={{ borderColor: `${ACCENT}55`, color: ACCENT }}>
          {challenge.kind}
        </span>
        <span className="tag">difficulty {challenge.difficulty}/3</span>
        {challenge.timeLimitSec && <span className="tag">{challenge.timeLimitSec}s</span>}
      </div>

      {challenge.taunt && (
        <p className="mb-4 border-l-2 border-neon-purple/60 pl-3 font-mono text-xs italic text-neon-purple">
          {active.speaker}: “{challenge.taunt}”
        </p>
      )}

      {challenge.kind === "type-sprint" && (
        <TypeSprintChallenge challenge={challenge} {...props} />
      )}
      {challenge.kind === "bug-hunt" && <BugHuntChallenge challenge={challenge} {...props} />}
      {challenge.kind === "sequence" && <SequenceChallenge challenge={challenge} {...props} />}
      {challenge.kind === "quiz" && <QuizChallenge challenge={challenge} {...props} />}
      {challenge.kind === "stack-match" && (
        <StackMatchChallenge challenge={challenge} {...props} />
      )}

      <div className="mt-5 border-t border-white/10 pt-3 text-center">
        <button
          type="button"
          onClick={cancelChallenge}
          className="font-mono text-[11px] text-ink-muted underline-offset-2 hover:text-ink-soft hover:underline"
        >
          Flee the trial (no penalty)
        </button>
      </div>
    </ModalShell>
  );
}
