"use client";

import { useGameStore, selectInputBlocked } from "@/state/gameStore";
import { input, type DirectionState } from "@/game/systems/input";
import { useIsTouch } from "@/components/system/useIsTouch";

// On-screen D-pad + interact button for touch devices. Feeds the same input
// singleton the keyboard uses, so movement is identical across inputs.

export function MobileControls() {
  const isTouch = useIsTouch();
  const phase = useGameStore((s) => s.phase);
  const blocked = useGameStore(selectInputBlocked);

  if (!isTouch || phase !== "playing" || blocked) return null;

  const hold = (dir: keyof DirectionState) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      input.setDir(dir, true);
    },
    onPointerUp: () => input.setDir(dir, false),
    onPointerLeave: () => input.setDir(dir, false),
    onPointerCancel: () => input.setDir(dir, false),
  });

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between p-4 select-none">
      {/* D-pad */}
      <div className="pointer-events-auto grid grid-cols-3 grid-rows-3 gap-1.5">
        <span />
        <PadButton label="Up" {...hold("up")}>
          ▲
        </PadButton>
        <span />
        <PadButton label="Left" {...hold("left")}>
          ◀
        </PadButton>
        <span />
        <PadButton label="Right" {...hold("right")}>
          ▶
        </PadButton>
        <span />
        <PadButton label="Down" {...hold("down")}>
          ▼
        </PadButton>
        <span />
      </div>

      {/* Interact */}
      <button
        type="button"
        aria-label="Interact"
        onPointerDown={(e) => {
          e.preventDefault();
          input.queueInteract();
        }}
        className="pointer-events-auto flex h-20 w-20 items-center justify-center rounded-full border border-neon-cyan/60 bg-neon-cyan/15 font-mono text-lg font-bold text-neon-cyan shadow-neon active:scale-95"
      >
        E
      </button>
    </div>
  );
}

function PadButton({
  label,
  children,
  ...handlers
}: {
  label: string;
  children: React.ReactNode;
} & React.HTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      aria-label={label}
      {...handlers}
      className="flex h-14 w-14 items-center justify-center rounded-lg border border-white/15 bg-black/50 font-mono text-ink-soft backdrop-blur active:border-neon-cyan active:text-neon-cyan"
    >
      {children}
    </button>
  );
}
