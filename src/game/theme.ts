// Shared palette (mirrors tailwind.config.ts / globals.css) for the canvas.

import type { AccentColor } from "./types";

export const COLORS = {
  bg: 0x08080c,
  floor: 0x101018,
  floorAlt: 0x14141f,
  grid: 0x1d1d2b,
  wall: 0x05050a,
  cyan: 0x00d4ff,
  purple: 0x7c3aed,
  coral: 0xff6b6b,
  lime: 0x7cfc00,
  gold: 0xffd166,
  white: 0xffffff,
  ink: 0xa0a0a0,
} as const;

export function accentHex(accent: AccentColor): number {
  return COLORS[accent];
}

export function accentCss(accent: AccentColor): string {
  return "#" + accentHex(accent).toString(16).padStart(6, "0");
}
