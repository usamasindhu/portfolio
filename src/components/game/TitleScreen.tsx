"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useGameStore } from "@/state/gameStore";
import { profile } from "@/content/profile";
import { formatTime } from "@/game/scoring";

function useTypewriter(words: string[], enabled: boolean): string {
  const [text, setText] = useState(words[0] ?? "");
  useEffect(() => {
    if (!enabled) {
      setText(words[0] ?? "");
      return;
    }
    let wordIdx = 0;
    let charIdx = 0;
    let deleting = false;
    let timeout: number;
    const tick = () => {
      const current = words[wordIdx];
      charIdx += deleting ? -1 : 1;
      setText(current.slice(0, charIdx));
      let delay = deleting ? 45 : 90;
      if (!deleting && charIdx === current.length) {
        delay = 1500;
        deleting = true;
      } else if (deleting && charIdx === 0) {
        deleting = false;
        wordIdx = (wordIdx + 1) % words.length;
        delay = 350;
      }
      timeout = window.setTimeout(tick, delay);
    };
    timeout = window.setTimeout(tick, 400);
    return () => window.clearTimeout(timeout);
  }, [words, enabled]);
  return text;
}

export function TitleScreen() {
  const playerName = useGameStore((s) => s.playerName);
  const setPlayerName = useGameStore((s) => s.setPlayerName);
  const startRun = useGameStore((s) => s.startRun);
  const best = useGameStore((s) => s.best);
  const hasPlayed = useGameStore((s) => s.hasPlayed);
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const role = useTypewriter(profile.roles as unknown as string[], !settings.reducedMotion);

  return (
    <div className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/70 to-black/90 backdrop-blur-[2px]" />

      <div className="panel relative w-full max-w-lg p-6 text-center sm:p-8 animate-fade-in-up">
        <div className="font-mono text-[11px] uppercase tracking-[0.35em] text-neon-purple">
          A playable portfolio
        </div>
        <h1 className="mt-2 font-display text-3xl font-extrabold text-white neon-text sm:text-4xl">
          {profile.name}
        </h1>
        <div className="mt-1 h-6 font-mono text-sm text-neon-cyan">
          {role}
          <span className="animate-pulse-glow">_</span>
        </div>

        <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-ink-soft">
          Enter the Portfolio Dungeon. Clear each trial to unlock the real work behind it —
          projects, skills, and story. An AI ARCHITECT is watching how you play.
        </p>

        <div className="mt-6 text-left">
          <label htmlFor="player-name" className="font-mono text-[11px] text-ink-muted">
            YOUR NAME (for the Hall of Records)
          </label>
          <input
            id="player-name"
            value={playerName}
            maxLength={24}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="anon-runner"
            className="mt-1 w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 font-mono text-sm text-ink outline-none focus:border-neon-cyan"
          />
        </div>

        <button
          type="button"
          onClick={startRun}
          className="btn btn-primary mt-5 w-full justify-center py-3 text-base"
        >
          {hasPlayed ? "Start a New Run" : "Enter the Dungeon"}
        </button>

        {best && (
          <div className="mt-3 font-mono text-xs text-ink-muted">
            personal best · <span className="text-neon-gold">{best.score}</span> pts · rank{" "}
            <span className="text-neon-gold">{best.rank}</span> · {formatTime(best.timeMs)}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 border-t border-white/10 pt-4 font-mono text-xs text-ink-soft">
          <Toggle
            label="Reduced motion"
            on={settings.reducedMotion}
            onChange={(v) => updateSettings({ reducedMotion: v })}
          />
          <Toggle
            label="CRT scanlines"
            on={settings.crt}
            onChange={(v) => updateSettings({ crt: v })}
          />
        </div>

        <div className="mt-4 font-mono text-[11px] text-ink-muted">
          Not here to play?{" "}
          <Link href="/" className="text-neon-cyan underline-offset-2 hover:underline">
            View the classic portfolio
          </Link>
        </div>
      </div>
    </div>
  );
}

function Toggle({
  label,
  on,
  onChange,
}: {
  label: string;
  on: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex items-center gap-2"
    >
      <span
        className={`relative inline-block h-4 w-8 rounded-full border transition ${
          on ? "border-neon-cyan bg-neon-cyan/30" : "border-white/20 bg-black/40"
        }`}
      >
        <span
          className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${
            on ? "left-4" : "left-0.5"
          }`}
        />
      </span>
      {label}
    </button>
  );
}
