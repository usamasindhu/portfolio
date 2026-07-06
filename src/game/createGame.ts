// Client-only entry point for the Phaser game. Everything Phaser-related is
// imported lazily through this module (never at the top level of a component)
// so the server bundle never touches `window`.

import * as Phaser from "phaser";
import { BootScene } from "./scenes/BootScene";
import { WorldScene } from "./scenes/WorldScene";

export function mountGame(parent: HTMLElement): Phaser.Game {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    backgroundColor: "#08080c",
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: "100%",
      height: "100%",
    },
    physics: {
      default: "arcade",
      arcade: { gravity: { x: 0, y: 0 }, debug: false },
    },
    render: { antialias: true, pixelArt: false },
    audio: { noAudio: true },
    scene: [BootScene, WorldScene],
    banner: false,
  };

  return new Phaser.Game(config);
}
