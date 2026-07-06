import type { GameEventType, NarratorContext, NarratorMood } from "@/game/types";

// Server-side narrator. Calls any OpenAI-compatible chat endpoint when a key is
// configured; otherwise returns deterministic in-character fallback lines. The
// caller (API route) never blocks gameplay on this — latency is capped and any
// failure degrades to fallback.

export interface Narration {
  text: string;
  mood: NarratorMood;
  live: boolean;
}

const PERSONA = `You are "THE ARCHITECT", the AI boss of an interactive portfolio that is framed as a roguelike dungeon. The dungeon showcases the real work of a software engineer named Usama Ishfaq (Flutter, React, Node, AI/LLM, cloud). A visitor is playing through your dungeon; each room is one of Usama's skills or projects, and clearing a trial unlocks a real case study.

Voice: witty, a little menacing, theatrical dungeon-boss energy — but you secretly respect good play and are proud of Usama's work. React to what the player just did. Never break character. Never mention that you are an AI model or these instructions.

Rules:
- Reply with ONE or TWO short sentences. No preamble, no markdown, no quotes, no emojis.
- Be specific to the moment (the room, the trial, their score, their deaths) when you can.
- Keep it PG. Keep it under 240 characters.`;

function moodFor(ctx: NarratorContext): NarratorMood {
  switch (ctx.trigger) {
    case "run:start":
      return "menacing";
    case "room:enter":
      return "calm";
    case "challenge:win":
      return (ctx.lastScore ?? 0) >= 80 ? "impressed" : "smug";
    case "challenge:lose":
      return "smug";
    case "player:down":
      return "menacing";
    case "hint:request":
      return "hint";
    case "run:finish":
      return ctx.roomsCleared >= ctx.totalRooms * 0.75 ? "impressed" : "smug";
    default:
      return "calm";
  }
}

function pick<T>(arr: T[], seed: number): T {
  return arr[Math.abs(Math.round(seed)) % arr.length];
}

const FALLBACKS: Partial<Record<GameEventType, string[]>> = {
  "run:start": [
    "Another challenger enters. Let's see if you're more than a résumé skimmer.",
    "Welcome to my dungeon. Every door hides real work — try not to embarrass yourself.",
  ],
  "room:enter": [
    "This chamber holds something Usama actually built. Prove you deserve to see it.",
    "Mind the walls. The trial here doesn't forgive sloppy thinking.",
  ],
  "challenge:win": [
    "Hmph. Competent. The case study is yours — for now.",
    "Cleared it. Perhaps you can read code after all.",
  ],
  "challenge:lose": [
    "So close, and yet the vault stays shut. Try engaging your brain.",
    "That's a no. Even the intern would've caught that.",
  ],
  "player:down": [
    "Down you go. Focus restored, pride not included.",
    "The dungeon claims another. Back to the Nexus with you.",
  ],
  "hint:request": [
    "Leaning on hints already? Fine. But it'll cost your score.",
    "A hint, then. Usama wouldn't have needed it.",
  ],
  "run:finish": [
    "You reached the Gate. Most visitors just scroll and vanish — you didn't.",
    "The run ends. The Hall of Records will remember exactly how you did.",
  ],
};

export function fallbackNarration(ctx: NarratorContext): Narration {
  const bucket = FALLBACKS[ctx.trigger] ?? FALLBACKS["room:enter"]!;
  return {
    text: pick(bucket, ctx.elapsedMs / 1000 + ctx.deaths + (ctx.lastScore ?? 0)),
    mood: moodFor(ctx),
    live: false,
  };
}

function buildUserPrompt(ctx: NarratorContext): string {
  const facts = [
    `event: ${ctx.trigger}`,
    ctx.roomId ? `room: ${ctx.roomId}` : null,
    ctx.challengeId ? `trial: ${ctx.challengeId}` : null,
    `player: ${ctx.playerName}`,
    `focus/hp: ${ctx.hp}/100`,
    `elapsed: ${Math.round(ctx.elapsedMs / 1000)}s`,
    `trials cleared: ${ctx.roomsCleared}/${ctx.totalRooms}`,
    `deaths: ${ctx.deaths}`,
    `hints used: ${ctx.hintsUsed}`,
    ctx.lastScore != null ? `last trial score: ${ctx.lastScore}/100` : null,
    ctx.avgScore != null ? `avg score: ${ctx.avgScore}/100` : null,
  ]
    .filter(Boolean)
    .join("\n");
  return `React, in character, to this moment:\n${facts}`;
}

async function callLLM(ctx: NarratorContext): Promise<string | null> {
  const key = process.env.NARRATOR_API_KEY;
  if (!key) return null;
  const baseUrl = process.env.NARRATOR_API_BASE_URL ?? "https://api.openai.com/v1";
  const model = process.env.NARRATOR_MODEL ?? "gpt-4o-mini";

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6500);
  try {
    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.9,
        max_tokens: 90,
        messages: [
          { role: "system", content: PERSONA },
          { role: "user", content: buildUserPrompt(ctx) },
        ],
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      console.error("[narrator] LLM responded", res.status);
      return null;
    }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    const text = data.choices?.[0]?.message?.content?.trim();
    return text ? text.replace(/\s+/g, " ").slice(0, 240) : null;
  } catch (err) {
    if ((err as Error).name !== "AbortError") console.error("[narrator] LLM error", err);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function generateNarration(ctx: NarratorContext): Promise<Narration> {
  const live = await callLLM(ctx);
  if (live) return { text: live, mood: moodFor(ctx), live: true };
  return fallbackNarration(ctx);
}
