"use client";

import type { NarratorContext, NarratorMessage, NarratorMood } from "@/game/types";

interface NarrationResponse {
  text: string;
  mood: NarratorMood;
  live: boolean;
}

function clientFallback(ctx: NarratorContext): NarrationResponse {
  const lines: Record<string, string> = {
    "run:start": "Another challenger enters my dungeon. Impress me.",
    "challenge:win": "Cleared. The case study is yours — for now.",
    "challenge:lose": "A failure. The vault stays sealed.",
    "player:down": "Down you go. Back to the Nexus.",
    "run:finish": "The run ends. The Hall of Records remembers.",
  };
  return {
    text: lines[ctx.trigger] ?? "The dungeon hums. Keep moving.",
    mood: "calm",
    live: false,
  };
}

let counter = 0;

export async function requestNarration(ctx: NarratorContext): Promise<NarratorMessage> {
  let payload: NarrationResponse;
  try {
    const res = await fetch("/api/narrator", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ctx),
    });
    payload = res.ok ? ((await res.json()) as NarrationResponse) : clientFallback(ctx);
  } catch {
    payload = clientFallback(ctx);
  }
  counter += 1;
  return {
    id: `n_${Date.now()}_${counter}`,
    text: payload.text,
    mood: payload.mood,
    live: payload.live,
    at: Date.now(),
  };
}
