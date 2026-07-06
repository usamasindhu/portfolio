import * as Phaser from "phaser";
import { generateTextures } from "@/game/systems/textures";

/** Generates procedural textures, then hands off to the data-driven WorldScene. */
export class BootScene extends Phaser.Scene {
  constructor() {
    super("Boot");
  }

  create(): void {
    generateTextures(this);
    this.scene.start("World");
  }
}
