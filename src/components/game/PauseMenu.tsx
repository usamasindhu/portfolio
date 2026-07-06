"use client";

import Link from "next/link";
import { useGameStore } from "@/state/gameStore";
import { ModalShell } from "./ModalShell";

export function PauseMenu() {
  const phase = useGameStore((s) => s.phase);
  const resumeRun = useGameStore((s) => s.resumeRun);
  const startRun = useGameStore((s) => s.startRun);
  const finishRun = useGameStore((s) => s.finishRun);
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);

  if (phase !== "paused") return null;

  return (
    <ModalShell title="Paused" accent="#00d4ff" size="sm" onClose={resumeRun}>
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-2">
          <label className="flex items-center justify-between panel px-3 py-2 font-mono text-sm">
            Reduced motion
            <input
              type="checkbox"
              checked={settings.reducedMotion}
              onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
              className="h-4 w-4 accent-[#00d4ff]"
            />
          </label>
          <label className="flex items-center justify-between panel px-3 py-2 font-mono text-sm">
            CRT scanlines
            <input
              type="checkbox"
              checked={settings.crt}
              onChange={(e) => updateSettings({ crt: e.target.checked })}
              className="h-4 w-4 accent-[#00d4ff]"
            />
          </label>
          <label className="flex items-center justify-between panel px-3 py-2 font-mono text-sm">
            Mute audio
            <input
              type="checkbox"
              checked={settings.muted}
              onChange={(e) => updateSettings({ muted: e.target.checked })}
              className="h-4 w-4 accent-[#00d4ff]"
            />
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <button type="button" className="btn btn-primary justify-center" onClick={resumeRun}>
            Resume
          </button>
          <button
            type="button"
            className="btn justify-center"
            onClick={() => {
              if (confirm("End this run and see your score?")) finishRun();
            }}
          >
            End run &amp; score me
          </button>
          <button
            type="button"
            className="btn justify-center"
            onClick={() => {
              if (confirm("Restart from the Nexus? Trial progress this run resets.")) startRun();
            }}
          >
            Restart run
          </button>
          <Link href="/" className="btn justify-center">
            Exit to Portfolio
          </Link>
        </div>
      </div>
    </ModalShell>
  );
}
