"use client";

import { useEffect, useRef } from "react";
import { useGameStore } from "@/state/gameStore";
import type { NarratorMood } from "@/game/types";

const MOOD_COLOR: Record<NarratorMood, string> = {
  calm: "#00d4ff",
  smug: "#7c3aed",
  impressed: "#7cfc00",
  menacing: "#ff6b6b",
  hint: "#ffd166",
};

export function NarratorFeed() {
  const phase = useGameStore((s) => s.phase);
  const messages = useGameStore((s) => s.narrator);
  const thinking = useGameStore((s) => s.narratorThinking);
  const scrollRef = useRef<HTMLDivElement>(null);

  const recent = messages.slice(-4);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking]);

  if (phase === "title") return null;
  if (recent.length === 0 && !thinking) return null;

  return (
    <div className="pointer-events-none absolute bottom-3 left-3 z-30 w-[min(92vw,26rem)] sm:bottom-4 sm:left-4">
      <div className="panel px-3 py-2.5">
        <div className="mb-1 flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse-glow rounded-full bg-neon-purple shadow-[0_0_8px_#7c3aed]" />
          <span className="font-mono text-[10px] uppercase tracking-widest text-neon-purple">
            ARCHITECT
          </span>
          <span className="ml-auto font-mono text-[9px] text-ink-muted">
            {thinking ? "thinking…" : "live narrator"}
          </span>
        </div>
        <div ref={scrollRef} className="scroll-slim max-h-28 space-y-1.5 overflow-y-auto pr-1">
          {recent.map((m, i) => (
            <p
              key={m.id}
              className="font-mono text-[12px] leading-snug"
              style={{
                color: MOOD_COLOR[m.mood],
                opacity: i === recent.length - 1 ? 1 : 0.55,
              }}
            >
              <span aria-hidden className="text-ink-muted">
                &gt;{" "}
              </span>
              {m.text}
              {!m.live && (
                <span className="ml-1 text-[9px] text-ink-muted" title="offline fallback line">
                  *
                </span>
              )}
            </p>
          ))}
          {thinking && (
            <p className="font-mono text-[12px] text-ink-muted">
              <span aria-hidden>&gt; </span>
              <span className="inline-flex gap-0.5">
                <Dot /> <Dot /> <Dot />
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function Dot() {
  return <span className="animate-pulse-glow">•</span>;
}
