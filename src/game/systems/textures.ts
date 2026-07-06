// Procedural texture generation — no binary art assets required. Everything the
// canvas needs (glow, player orb, sparks) is drawn at runtime, keeping the repo
// text-only and the aesthetic fully themeable.

import * as Phaser from "phaser";

export const TEX = {
  glow: "tex-glow",
  player: "tex-player",
  spark: "tex-spark",
  ring: "tex-ring",
} as const;

function radialCanvas(
  scene: Phaser.Scene,
  key: string,
  size: number,
  stops: Array<[number, string]>,
): void {
  if (scene.textures.exists(key)) return;
  const canvasTex = scene.textures.createCanvas(key, size, size);
  if (!canvasTex) return;
  const ctx = canvasTex.getContext();
  const r = size / 2;
  const grad = ctx.createRadialGradient(r, r, 0, r, r, r);
  for (const [offset, color] of stops) grad.addColorStop(offset, color);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  canvasTex.refresh();
}

export function generateTextures(scene: Phaser.Scene): void {
  // Soft omnidirectional glow used for lighting, particles, and auras.
  radialCanvas(scene, TEX.glow, 128, [
    [0, "rgba(255,255,255,0.9)"],
    [0.35, "rgba(255,255,255,0.35)"],
    [1, "rgba(255,255,255,0)"],
  ]);

  // Small spark for ambient particles.
  radialCanvas(scene, TEX.spark, 16, [
    [0, "rgba(255,255,255,1)"],
    [0.6, "rgba(255,255,255,0.5)"],
    [1, "rgba(255,255,255,0)"],
  ]);

  // Player orb — bright core fading to a cyan rim.
  if (!scene.textures.exists(TEX.player)) {
    const size = 40;
    const canvasTex = scene.textures.createCanvas(TEX.player, size, size);
    if (canvasTex) {
      const ctx = canvasTex.getContext();
      const r = size / 2;
      const grad = ctx.createRadialGradient(r, r, 2, r, r, r);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.4, "rgba(0,212,255,0.95)");
      grad.addColorStop(0.85, "rgba(0,140,190,0.9)");
      grad.addColorStop(1, "rgba(0,80,120,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(r, r, r, 0, Math.PI * 2);
      ctx.fill();
      canvasTex.refresh();
    }
  }

  // A thin ring used for interactable highlights.
  if (!scene.textures.exists(TEX.ring)) {
    const size = 96;
    const canvasTex = scene.textures.createCanvas(TEX.ring, size, size);
    if (canvasTex) {
      const ctx = canvasTex.getContext();
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
      ctx.stroke();
      canvasTex.refresh();
    }
  }
}
