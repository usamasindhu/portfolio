"use client";

import { useEffect, useRef } from "react";
import { useGameStore } from "@/state/gameStore";
import { requestNarration } from "@/lib/llm/client";
import type { NarratorContext } from "@/game/types";

// Headless controller: watches the store's pending narrator context, coalesces
// rapid triggers, and fetches narration off the gameplay critical path. A short
// minimum interval keeps LLM usage (and cost) sane.

const MIN_INTERVAL_MS = 1400;

export function NarratorController() {
  const pending = useGameStore((s) => s.pendingNarrator);
  const clearPending = useGameStore((s) => s.clearPendingNarrator);
  const addNarratorMessage = useGameStore((s) => s.addNarratorMessage);
  const setThinking = useGameStore((s) => s.setNarratorThinking);

  const busyRef = useRef(false);
  const latestRef = useRef<NarratorContext | null>(null);
  const lastAtRef = useRef(0);

  useEffect(() => {
    if (!pending) return;
    latestRef.current = pending;
    clearPending();

    const run = async () => {
      if (busyRef.current) return;
      const ctx = latestRef.current;
      if (!ctx) return;
      latestRef.current = null;

      const sinceLast = Date.now() - lastAtRef.current;
      if (sinceLast < MIN_INTERVAL_MS) {
        await new Promise((r) => setTimeout(r, MIN_INTERVAL_MS - sinceLast));
      }

      busyRef.current = true;
      setThinking(true);
      try {
        const message = await requestNarration(ctx);
        addNarratorMessage(message);
        lastAtRef.current = Date.now();
      } finally {
        setThinking(false);
        busyRef.current = false;
        // Process any context that arrived while we were busy.
        if (latestRef.current) void run();
      }
    };

    void run();
  }, [pending, clearPending, addNarratorMessage, setThinking]);

  return null;
}
