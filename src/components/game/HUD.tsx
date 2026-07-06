"use client";

import { useMemo } from "react";
import { useGameStore, MAX_HP } from "@/state/gameStore";
import { getRoom } from "@/content/rooms";
import { accentCss } from "@/game/theme";
import { formatTime, TOTAL_TRIALS } from "@/game/scoring";
import {
  IconPause,
  IconPlay,
  IconTrophy,
  IconSound,
  IconMute,
  IconHelp,
} from "@/components/system/icons";

export function HUD() {
  const phase = useGameStore((s) => s.phase);
  const currentRoom = useGameStore((s) => s.currentRoom);
  const hp = useGameStore((s) => s.run.hp);
  const elapsedMs = useGameStore((s) => s.run.elapsedMs);
  const deaths = useGameStore((s) => s.run.deaths);
  const trials = useGameStore((s) => Object.keys(s.results).length);
  const best = useGameStore((s) => s.best);
  const muted = useGameStore((s) => s.settings.muted);

  const pauseRun = useGameStore((s) => s.pauseRun);
  const resumeRun = useGameStore((s) => s.resumeRun);
  const openLeaderboard = useGameStore((s) => s.openLeaderboard);
  const openDialog = useGameStore((s) => s.openDialog);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const room = useMemo(() => getRoom(currentRoom), [currentRoom]);
  const accent = accentCss(room.accent);
  const hpPct = Math.round((hp / MAX_HP) * 100);

  if (phase !== "playing" && phase !== "paused") return null;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 p-3 sm:p-4">
      <div className="mx-auto flex max-w-6xl items-start justify-between gap-3">
        {/* Room + vitals */}
        <div className="panel pointer-events-auto max-w-[62%] px-3 py-2 sm:px-4 sm:py-3">
          <div className="flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ background: accent, boxShadow: `0 0 10px ${accent}` }}
            />
            <h1
              className="truncate font-display text-sm font-bold sm:text-base"
              style={{ color: accent }}
            >
              {room.name}
            </h1>
          </div>
          <p className="mt-0.5 truncate font-mono text-[11px] text-ink-soft sm:text-xs">
            {room.subtitle}
          </p>

          <div className="mt-2 flex items-center gap-3">
            <div
              className="h-2 w-28 overflow-hidden rounded-full border border-white/10 bg-black/50 sm:w-40"
              role="progressbar"
              aria-valuenow={hpPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Focus"
            >
              <div
                className="h-full rounded-full transition-[width] duration-300"
                style={{
                  width: `${hpPct}%`,
                  background:
                    hpPct > 40
                      ? "linear-gradient(90deg,#00d4ff,#7c3aed)"
                      : "linear-gradient(90deg,#ff6b6b,#ffd166)",
                }}
              />
            </div>
            <span className="font-mono text-[11px] text-ink-soft">FOCUS</span>
          </div>
        </div>

        {/* Stats + controls */}
        <div className="pointer-events-auto flex flex-col items-end gap-2">
          <div className="panel flex items-center gap-3 px-3 py-2 font-mono text-xs">
            <Stat label="TIME" value={formatTime(elapsedMs)} />
            <Divider />
            <Stat label="TRIALS" value={`${trials}/${TOTAL_TRIALS}`} />
            {deaths > 0 && (
              <>
                <Divider />
                <Stat label="DOWNS" value={String(deaths)} tone="#ff6b6b" />
              </>
            )}
            {best && (
              <>
                <Divider />
                <Stat label="BEST" value={String(best.score)} tone="#ffd166" />
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <HudButton
              label={phase === "paused" ? "Resume" : "Pause"}
              onClick={() => (phase === "paused" ? resumeRun() : pauseRun())}
            >
              {phase === "paused" ? <IconPlay /> : <IconPause />}
            </HudButton>
            <HudButton label="Hall of Records" onClick={openLeaderboard}>
              <IconTrophy />
            </HudButton>
            <HudButton
              label={muted ? "Unmute" : "Mute"}
              onClick={() => updateSettings({ muted: !muted })}
            >
              {muted ? <IconMute /> : <IconSound />}
            </HudButton>
            <HudButton
              label="How to play"
              onClick={() =>
                openDialog({
                  speaker: "How to Play",
                  lines: [
                    "Move: WASD or Arrow keys (or the on-screen pad on mobile).",
                    "Interact: press E or Space next to a glowing node.",
                    "Clear a trial to unlock the real case study behind it.",
                    "Reach the Gate Out in Contact to finish and be ranked.",
                  ],
                })
              }
            >
              <IconHelp />
            </HudButton>
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="flex flex-col items-center leading-tight">
      <span className="text-[9px] text-ink-muted">{label}</span>
      <span className="font-bold" style={tone ? { color: tone } : undefined}>
        {value}
      </span>
    </div>
  );
}

function Divider() {
  return <span className="h-6 w-px bg-white/10" />;
}

function HudButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="panel flex h-9 w-9 items-center justify-center text-ink-soft transition hover:text-neon-cyan"
    >
      {children}
    </button>
  );
}
