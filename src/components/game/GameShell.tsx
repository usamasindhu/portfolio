"use client";

import { useEffect, useRef } from "react";
import type * as Phaser from "phaser";
import { useGameStore } from "@/state/gameStore";
import { useHydrated } from "@/components/system/useHydrated";

import { HUD } from "./HUD";
import { TitleScreen } from "./TitleScreen";
import { NarratorFeed } from "./NarratorFeed";
import { DialogPanel } from "./DialogPanel";
import { CaseStudyModal } from "./CaseStudyModal";
import { PauseMenu } from "./PauseMenu";
import { SummaryScreen } from "./SummaryScreen";
import { LeaderboardPanel } from "./LeaderboardPanel";
import { MobileControls } from "./MobileControls";
import { NarratorController } from "./NarratorController";
import { AudioController } from "./AudioController";
import { ChallengeOverlay } from "@/components/challenges/ChallengeOverlay";

export function GameShell() {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const hydrated = useHydrated();

  const phase = useGameStore((s) => s.phase);
  const pauseRun = useGameStore((s) => s.pauseRun);
  const resumeRun = useGameStore((s) => s.resumeRun);

  // Mount Phaser (client-only, dynamic import so the server never touches window).
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const { mountGame } = await import("@/game/createGame");
      if (cancelled || !containerRef.current || gameRef.current) return;
      gameRef.current = mountGame(containerRef.current);
    })();
    return () => {
      cancelled = true;
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, []);

  // Escape toggles pause (modals intercept Escape first via capture phase).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const s = useGameStore.getState();
      if (s.activeChallenge || s.activeDialog || s.activeCaseStudy || s.leaderboardOpen) return;
      if (s.phase === "playing") pauseRun();
      else if (s.phase === "paused") resumeRun();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pauseRun, resumeRun]);

  return (
    <main
      id="content"
      className="relative h-[100dvh] w-screen overflow-hidden bg-bg"
      aria-label="Portfolio dungeon game"
    >
      {/* Phaser canvas target */}
      <div ref={containerRef} className="absolute inset-0" aria-hidden="true" />

      {/* Headless controllers */}
      <NarratorController />
      <AudioController />

      {/* Persistent HUD + narrator */}
      <HUD />
      <NarratorFeed />
      <MobileControls />

      {/* Screens / modals */}
      {hydrated && phase === "title" && <TitleScreen />}
      <DialogPanel />
      <ChallengeOverlay />
      <CaseStudyModal />
      <LeaderboardPanel />
      <PauseMenu />
      <SummaryScreen />

      {!hydrated && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-bg">
          <div className="font-mono text-sm text-neon-cyan animate-pulse-glow">
            entering the dungeon…
          </div>
        </div>
      )}
    </main>
  );
}
