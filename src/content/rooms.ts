// World map: each portfolio section becomes a dungeon room. Walls are generated
// procedurally around the rectangular interior by the Phaser scene; here we only
// declare interior size, spawn, and interactables (in grid/tile coordinates).

import type { Interactable, RoomDef, RoomId } from "@/game/types";
import { projects } from "./projects";

const NARRATOR = "ARCHITECT";

// Grid positions for up to 6 project portals inside the Projects room.
const PROJECT_PORTAL_SLOTS: Array<{ gx: number; gy: number }> = [
  { gx: 3, gy: 2 },
  { gx: 8, gy: 2 },
  { gx: 13, gy: 2 },
  { gx: 3, gy: 7 },
  { gx: 8, gy: 7 },
  { gx: 13, gy: 7 },
];

const projectPortals: Interactable[] = projects.map((p, i) => {
  const slot = PROJECT_PORTAL_SLOTS[i % PROJECT_PORTAL_SLOTS.length];
  return {
    id: `portal-${p.slug}`,
    type: "terminal",
    gx: slot.gx,
    gy: slot.gy,
    label: p.title,
    accent: p.accent,
    action: {
      kind: "challenge",
      challengeId: p.challengeId,
      unlocks: { type: "project", id: p.slug },
      speaker: NARRATOR,
    },
  };
});

export const rooms: Record<RoomId, RoomDef> = {
  // ------------------------------- HUB -----------------------------------
  hub: {
    id: "hub",
    name: "The Nexus",
    subtitle: "Core of the Portfolio Dungeon",
    accent: "cyan",
    cols: 15,
    rows: 11,
    spawn: { gx: 7, gy: 7 },
    safe: true,
    introLines: [
      "So. Another visitor stumbles into my dungeon.",
      "I am the ARCHITECT — every line of Usama's work is a room here.",
      "Clear my trials and I'll unlock what he built. Fail, and I'll enjoy watching.",
    ],
    interactables: [
      {
        id: "boss-architect",
        type: "boss",
        gx: 7,
        gy: 1,
        label: "The ARCHITECT",
        accent: "purple",
        action: {
          kind: "dialog",
          speaker: NARRATOR,
          lines: [
            "Four doors. Four disciplines. One way out through Contact.",
            "Every room hides real work — case studies sealed behind a trial.",
            "Move with WASD or arrows. Interact with E or Space. Begin.",
          ],
        },
      },
      {
        id: "door-about",
        type: "door",
        gx: 2,
        gy: 2,
        label: "About — The Origin",
        accent: "cyan",
        action: { kind: "travel", target: "about" },
      },
      {
        id: "door-skills",
        type: "door",
        gx: 12,
        gy: 2,
        label: "Skills — The Arsenal",
        accent: "lime",
        action: { kind: "travel", target: "skills" },
      },
      {
        id: "door-experience",
        type: "door",
        gx: 2,
        gy: 9,
        label: "Experience — The Timeline",
        accent: "gold",
        action: { kind: "travel", target: "experience" },
      },
      {
        id: "door-projects",
        type: "door",
        gx: 12,
        gy: 9,
        label: "Projects — The Vaults",
        accent: "coral",
        action: { kind: "travel", target: "projects" },
      },
      {
        id: "door-contact",
        type: "door",
        gx: 7,
        gy: 9,
        label: "Contact — The Gate Out",
        accent: "purple",
        action: { kind: "travel", target: "contact" },
      },
      {
        id: "shrine-leaderboard",
        type: "shrine",
        gx: 7,
        gy: 5,
        label: "Hall of Records",
        accent: "gold",
        action: { kind: "leaderboard" },
      },
    ],
  },

  // ------------------------------ ABOUT ----------------------------------
  about: {
    id: "about",
    name: "The Origin",
    subtitle: "Who is Usama Ishfaq?",
    accent: "cyan",
    cols: 13,
    rows: 9,
    spawn: { gx: 6, gy: 7 },
    introLines: [
      "The Origin room. Where every engineer's story begins.",
      "Type the boot sequence and I'll open the codex.",
    ],
    interactables: [
      {
        id: "door-about-hub",
        type: "door",
        gx: 1,
        gy: 7,
        label: "Back to the Nexus",
        action: { kind: "travel", target: "hub" },
      },
      {
        id: "guardian-about",
        type: "terminal",
        gx: 6,
        gy: 1,
        label: "Boot Terminal",
        accent: "cyan",
        action: {
          kind: "challenge",
          challengeId: "ch-about-typesprint",
          unlocks: { type: "section", id: "about" },
          speaker: NARRATOR,
        },
      },
      {
        id: "codex-about",
        type: "chest",
        gx: 6,
        gy: 4,
        label: "The Codex",
        accent: "cyan",
        requires: { type: "section", id: "about" },
        action: {
          kind: "reveal",
          unlock: { type: "section", id: "about" },
          speaker: NARRATOR,
          lines: ["The codex is yours. Read who he is."],
        },
      },
    ],
  },

  // --------------------------- EXPERIENCE --------------------------------
  experience: {
    id: "experience",
    name: "The Timeline",
    subtitle: "A career, floor by floor",
    accent: "gold",
    cols: 15,
    rows: 11,
    spawn: { gx: 7, gy: 9 },
    introLines: [
      "The Timeline. Five roles, five years, one ascent.",
      "The Warden guards the order of history. Prove you know it.",
    ],
    interactables: [
      {
        id: "door-experience-hub",
        type: "door",
        gx: 1,
        gy: 9,
        label: "Back to the Nexus",
        action: { kind: "travel", target: "hub" },
      },
      {
        id: "guardian-experience",
        type: "boss",
        gx: 7,
        gy: 1,
        label: "The Timeline Warden",
        accent: "gold",
        action: {
          kind: "challenge",
          challengeId: "ch-exp-sequence",
          unlocks: { type: "section", id: "experience" },
          speaker: NARRATOR,
        },
      },
      {
        id: "echo-experience",
        type: "chest",
        gx: 7,
        gy: 5,
        label: "Career Ledger",
        accent: "gold",
        requires: { type: "section", id: "experience" },
        action: {
          kind: "reveal",
          unlock: { type: "section", id: "experience" },
          speaker: NARRATOR,
          lines: ["The ledger opens. Every role, laid bare."],
        },
      },
    ],
  },

  // ------------------------------ SKILLS ---------------------------------
  skills: {
    id: "skills",
    name: "The Arsenal",
    subtitle: "Tools of the trade",
    accent: "lime",
    cols: 15,
    rows: 11,
    spawn: { gx: 7, gy: 9 },
    introLines: [
      "The Arsenal. Every weapon he's mastered hangs on these walls.",
      "Match them from memory to claim the inventory.",
    ],
    interactables: [
      {
        id: "door-skills-hub",
        type: "door",
        gx: 1,
        gy: 9,
        label: "Back to the Nexus",
        action: { kind: "travel", target: "hub" },
      },
      {
        id: "guardian-skills",
        type: "terminal",
        gx: 7,
        gy: 1,
        label: "The Arsenal Vault",
        accent: "lime",
        action: {
          kind: "challenge",
          challengeId: "ch-skills-match",
          unlocks: { type: "section", id: "skills" },
          speaker: NARRATOR,
        },
      },
      {
        id: "rack-skills",
        type: "chest",
        gx: 7,
        gy: 5,
        label: "Weapon Rack",
        accent: "lime",
        requires: { type: "section", id: "skills" },
        action: {
          kind: "reveal",
          unlock: { type: "section", id: "skills" },
          speaker: NARRATOR,
          lines: ["The rack unlocks. Inspect the arsenal."],
        },
      },
    ],
  },

  // ----------------------------- PROJECTS --------------------------------
  projects: {
    id: "projects",
    name: "The Vaults",
    subtitle: "Six builds, six trials",
    accent: "coral",
    cols: 17,
    rows: 11,
    spawn: { gx: 8, gy: 9 },
    introLines: [
      "The Vaults. Six of his real builds, each sealed behind a trial.",
      "Crack a vault and the case study is yours.",
    ],
    interactables: [
      {
        id: "door-projects-hub",
        type: "door",
        gx: 1,
        gy: 9,
        label: "Back to the Nexus",
        action: { kind: "travel", target: "hub" },
      },
      ...projectPortals,
    ],
  },

  // ------------------------------ CONTACT --------------------------------
  contact: {
    id: "contact",
    name: "The Gate Out",
    subtitle: "Every dungeon has an exit",
    accent: "purple",
    cols: 13,
    rows: 9,
    spawn: { gx: 6, gy: 7 },
    introLines: [
      "You reached the Gate. Impressive — most just scroll and leave.",
      "Take what you need to reach him. Then step through and be ranked.",
    ],
    interactables: [
      {
        id: "door-contact-hub",
        type: "door",
        gx: 1,
        gy: 7,
        label: "Back to the Nexus",
        action: { kind: "travel", target: "hub" },
      },
      {
        id: "shrine-contact",
        type: "shrine",
        gx: 6,
        gy: 4,
        label: "Contact Shrine",
        accent: "purple",
        action: {
          kind: "reveal",
          unlock: { type: "section", id: "contact" },
          speaker: NARRATOR,
          lines: ["Here is how you reach him in the waking world."],
        },
      },
      {
        id: "link-email",
        type: "chest",
        gx: 3,
        gy: 2,
        label: "Send a Message",
        accent: "cyan",
        action: {
          kind: "link",
          url: "mailto:usamasandhu1642@gmail.com?subject=Project Inquiry&body=Hello Usama, I'd like to discuss a project with you.",
          label: "Email Usama",
        },
      },
      {
        id: "link-resume",
        type: "chest",
        gx: 9,
        gy: 2,
        label: "Grab the Resume",
        accent: "gold",
        action: {
          kind: "link",
          url: "https://drive.usercontent.google.com/u/0/uc?id=1iGFsyjUZfU-g0h_QlkvDFPyv8YrU55N0&export=download",
          label: "Download Resume",
        },
      },
      {
        id: "gate-finish",
        type: "exit",
        gx: 6,
        gy: 1,
        label: "The Gate Out",
        accent: "purple",
        action: { kind: "finish" },
      },
    ],
  },
};

export const roomList: RoomDef[] = Object.values(rooms);

export function getRoom(id: RoomId): RoomDef {
  return rooms[id];
}
