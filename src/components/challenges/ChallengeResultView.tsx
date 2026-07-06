"use client";

interface Props {
  success: boolean;
  score: number;
  note?: string;
  explanation?: string;
  onContinue: () => void;
}

export function ChallengeResultView({ success, score, note, explanation, onContinue }: Props) {
  return (
    <div className="animate-fade-in-up space-y-4 text-center">
      <div
        className="font-display text-3xl font-bold neon-text"
        style={{ color: success ? "#7cfc00" : "#ff6b6b" }}
      >
        {success ? "TRIAL CLEARED" : "TRIAL FAILED"}
      </div>

      {success && (
        <div className="font-mono text-sm text-ink-soft">
          skill score{" "}
          <span className="font-bold text-neon-cyan">{score}</span>
          /100
        </div>
      )}

      {note && <p className="font-mono text-sm text-ink">{note}</p>}

      {explanation && (
        <div className="panel mx-auto max-w-lg px-4 py-3 text-left">
          <div className="mb-1 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            The Lesson
          </div>
          <p className="font-mono text-xs leading-relaxed text-ink-soft">{explanation}</p>
        </div>
      )}

      <button
        type="button"
        className="btn btn-primary mx-auto"
        onClick={onContinue}
        autoFocus
      >
        {success ? "Claim the case study" : "Retreat and recover"}
      </button>
    </div>
  );
}
