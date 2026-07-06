// Challenge definitions. Each project + guarded section references one of these
// by id. Kinds map to interactive React mini-games rendered as overlays above
// the Phaser canvas.

import type { Challenge } from "@/game/types";

export const challenges: Record<string, Challenge> = {
  // --------------------------- Section guardians ---------------------------
  "ch-about-typesprint": {
    id: "ch-about-typesprint",
    kind: "type-sprint",
    title: "Boot Sequence",
    prompt: "Prove you can wield a keyboard, traveler. Type the incantation.",
    difficulty: 1,
    timeLimitSec: 30,
    language: "typescript",
    snippet: 'const engineer = { name: "Usama", years: 4, ships: true };',
    taunt: "A single typo and the compiler devours you.",
  },

  "ch-exp-sequence": {
    id: "ch-exp-sequence",
    kind: "sequence",
    title: "The Timeline Warden",
    prompt: "Order my career from first to most recent, or stay lost in time.",
    difficulty: 2,
    steps: [
      "Freelance — Fiverr & Upwork (2020)",
      "Innovage.io (2022)",
      "Tib.Al (2023)",
      "Turing.com (2024)",
      "XrossApps (2025)",
    ],
    successNote: "Chronology mastered. The years bow to you.",
    taunt: "History is written by those who remember it correctly.",
  },

  "ch-skills-match": {
    id: "ch-skills-match",
    kind: "stack-match",
    title: "The Arsenal Vault",
    prompt: "Match the tools of my trade. Memory is a weapon.",
    difficulty: 2,
    timeLimitSec: 60,
    tokens: ["Flutter", "React", "Node", "AWS", "Docker", "Python"],
    taunt: "Forget a pairing and the vault reshuffles.",
  },

  // ----------------------------- Project guards ----------------------------
  "ch-dicom-sequence": {
    id: "ch-dicom-sequence",
    kind: "sequence",
    title: "Diagnostic Pipeline",
    prompt: "Reconstruct the DICOM diagnostic pipeline in the correct order.",
    difficulty: 3,
    steps: [
      "Receive DICOM upload",
      "Parse metadata & pixel data",
      "Normalize & preprocess the image",
      "Run ML inference for findings",
      "Map findings to treatment suggestions",
      "Return the report to the clinician",
    ],
    successNote: "The scan resolves. A diagnosis emerges from the noise.",
    taunt: "One step out of place and the diagnosis is worthless.",
  },

  "ch-ship-sequence": {
    id: "ch-ship-sequence",
    kind: "sequence",
    title: "Release Ritual",
    prompt: "Ship Mashrab-e-Naab to both stores. Order the release ritual.",
    difficulty: 2,
    steps: [
      "Freeze features & bump the version",
      "Run tests on iOS & Android",
      "Build signed release artifacts",
      "Upload to App Store Connect & Play Console",
      "Submit for review",
      "Roll out to production",
    ],
    successNote: "Approved. The app is live on both stores.",
    taunt: "Skip a step and the review board rejects you.",
  },

  "ch-prompt-bug": {
    id: "ch-prompt-bug",
    kind: "bug-hunt",
    title: "The Streaming Curse",
    prompt: "The chat stream hangs forever. Find the cursed line.",
    difficulty: 3,
    timeLimitSec: 45,
    language: "javascript",
    code: [
      "async function streamReply(messages) {",
      '  const res = await fetch("/api/chat", {',
      '    method: "POST",',
      "    body: JSON.stringify({ messages }),",
      "  });",
      "  const reader = res.body.getReader();",
      "  let text = '';",
      "  while (true) {",
      "    const { done, value } = reader.read();",
      "    if (done) break;",
      "    text += new TextDecoder().decode(value);",
      "  }",
      "  return text;",
      "}",
    ],
    buggyLine: 8,
    explanation:
      "reader.read() returns a Promise — without await, `done` and `value` are undefined and the loop spins forever. It must be `await reader.read()`.",
    taunt: "It compiles. That is the cruelest kind of bug.",
  },

  "ch-checkout-bug": {
    id: "ch-checkout-bug",
    kind: "bug-hunt",
    title: "The Overcharge Hex",
    prompt: "Customers are billed for a phantom item. Find the flaw.",
    difficulty: 2,
    timeLimitSec: 40,
    language: "javascript",
    code: [
      "function cartTotal(cart) {",
      "  let sum = 0;",
      "  for (let i = 0; i <= cart.length; i++) {",
      "    sum += cart[i].price * cart[i].qty;",
      "  }",
      "  return sum;",
      "}",
    ],
    buggyLine: 2,
    explanation:
      "The loop uses `i <= cart.length`, reading one index past the array. cart[cart.length] is undefined and crashes (or NaNs) the total. Use `i < cart.length`.",
    taunt: "Off by one. The oldest hex in the book.",
  },

  "ch-route-sequence": {
    id: "ch-route-sequence",
    kind: "sequence",
    title: "The Living Map",
    prompt: "Turn raw GPS chaos into an optimized route. Order the flow.",
    difficulty: 3,
    steps: [
      "Collect live GPS pings",
      "Clean & smooth the location stream",
      "Snap points to the road network",
      "Compute the optimized route",
      "Push updates to driver & ops",
    ],
    successNote: "The map breathes. Every driver has a path.",
    taunt: "Optimize before you clean the data and you optimize garbage.",
  },

  "ch-query-quiz": {
    id: "ch-query-quiz",
    kind: "quiz",
    title: "The Oracle of Aggregation",
    prompt: "Answer the Oracle to unlock the dashboard's data.",
    difficulty: 2,
    question:
      "In a MongoDB aggregation pipeline, which stage groups documents together to compute totals and averages?",
    options: ["$match", "$group", "$sort", "$lookup"],
    answerIndex: 1,
    explanation:
      "$group buckets documents by a key and runs accumulators like $sum and $avg — the heart of dashboard aggregation.",
    taunt: "Choose wrong and the data stays sealed.",
  },
};

export function getChallenge(id: string): Challenge | undefined {
  return challenges[id];
}
