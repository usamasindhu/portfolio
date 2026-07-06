import * as Phaser from "phaser";

import { getRoom } from "@/content/rooms";
import { COLORS, accentHex } from "@/game/theme";
import { TEX } from "@/game/systems/textures";
import { input } from "@/game/systems/input";
import { gameBus } from "@/game/bus";
import { selectInputBlocked, useGameStore } from "@/state/gameStore";
import type {
  Interactable,
  InteractableType,
  RoomDef,
  RoomId,
} from "@/game/types";

const TILE = 44;
const SPEED = TILE * 8.2;
const INTERACT_RADIUS = TILE * 1.15;

const GLYPHS: Record<InteractableType, string> = {
  door: "+",
  boss: "&",
  terminal: ">",
  chest: "$",
  shrine: "*",
  exit: "^",
  npc: "@",
};

interface Entry {
  def: Interactable;
  container: Phaser.GameObjects.Container;
  base: Phaser.GameObjects.Graphics;
  glyph: Phaser.GameObjects.Text;
  label: Phaser.GameObjects.Text;
  ring: Phaser.GameObjects.Image;
  px: number;
  py: number;
  cleared: boolean;
}

type ArcadeImage = Phaser.Physics.Arcade.Image;

export class WorldScene extends Phaser.Scene {
  private roomLayer!: Phaser.GameObjects.Container;
  private player?: ArcadeImage;
  private playerGlow?: Phaser.GameObjects.Image;
  private entries: Entry[] = [];
  private nearest: Entry | null = null;
  private worldW = 0;
  private worldH = 0;
  private timeAcc = 0;
  private emitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private unsubs: Array<() => void> = [];
  private keyHandlers: Array<[string, EventListenerOrEventListenerObject]> = [];
  private currentRoomId: RoomId = "hub";

  constructor() {
    super("World");
  }

  create(): void {
    this.roomLayer = this.add.container(0, 0);
    this.attachKeyboard();
    this.subscribeStore();

    this.currentRoomId = useGameStore.getState().currentRoom;
    this.buildRoom(this.currentRoomId);

    this.scale.on("resize", this.fitCamera, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanup, this);
    this.events.once(Phaser.Scenes.Events.DESTROY, this.cleanup, this);
  }

  // --------------------------- store wiring ------------------------------

  private subscribeStore(): void {
    this.unsubs.push(
      useGameStore.subscribe(
        (s) => s.currentRoom,
        (room) => {
          this.currentRoomId = room;
          this.buildRoom(room);
        },
      ),
    );
    this.unsubs.push(
      useGameStore.subscribe(
        (s) => s.worldEpoch,
        () => this.buildRoom(this.currentRoomId),
      ),
    );
    this.unsubs.push(
      useGameStore.subscribe(
        (s) => s.unlocked,
        () => this.refreshInteractables(),
      ),
    );
    this.unsubs.push(
      useGameStore.subscribe(
        (s) => s.settings.reducedMotion,
        (reduced) => this.emitter?.setVisible(!reduced).setActive(!reduced),
      ),
    );
  }

  // --------------------------- room building -----------------------------

  private buildRoom(roomId: RoomId): void {
    const room = getRoom(roomId);
    this.roomLayer.removeAll(true);
    this.entries = [];
    this.nearest = null;
    this.emitter = undefined;

    const gridW = room.cols + 2;
    const gridH = room.rows + 2;
    this.worldW = gridW * TILE;
    this.worldH = gridH * TILE;

    this.drawFloorAndWalls(room);
    this.buildAmbientParticles(room);
    this.buildInteractables(room);
    this.buildPlayer(room);

    this.physics.world.setBounds(TILE, TILE, room.cols * TILE, room.rows * TILE);
    this.refreshInteractables();
    this.fitCamera();
  }

  private drawFloorAndWalls(room: RoomDef): void {
    const accent = accentHex(room.accent);
    const g = this.add.graphics();
    this.roomLayer.add(g);

    // Wall ring.
    g.fillStyle(COLORS.wall, 1);
    g.fillRect(0, 0, this.worldW, this.worldH);

    // Interior floor.
    const ix = TILE;
    const iy = TILE;
    const iw = room.cols * TILE;
    const ih = room.rows * TILE;
    g.fillStyle(COLORS.floor, 1);
    g.fillRect(ix, iy, iw, ih);

    // Checkerboard + grid for depth.
    g.fillStyle(COLORS.floorAlt, 1);
    for (let c = 0; c < room.cols; c++) {
      for (let r = 0; r < room.rows; r++) {
        if ((c + r) % 2 === 0) {
          g.fillRect(ix + c * TILE, iy + r * TILE, TILE, TILE);
        }
      }
    }
    g.lineStyle(1, COLORS.grid, 0.5);
    for (let c = 0; c <= room.cols; c++) {
      g.lineBetween(ix + c * TILE, iy, ix + c * TILE, iy + ih);
    }
    for (let r = 0; r <= room.rows; r++) {
      g.lineBetween(ix, iy + r * TILE, ix + iw, iy + r * TILE);
    }

    // Neon interior border.
    g.lineStyle(3, accent, 0.9);
    g.strokeRect(ix + 1, iy + 1, iw - 2, ih - 2);

    // Corner accents on the wall ring.
    g.lineStyle(3, accent, 0.5);
    const c = TILE * 0.7;
    g.lineBetween(ix - 4, iy - 4, ix - 4 + c, iy - 4);
    g.lineBetween(ix - 4, iy - 4, ix - 4, iy - 4 + c);
    g.lineBetween(ix + iw + 4, iy + ih + 4, ix + iw + 4 - c, iy + ih + 4);
    g.lineBetween(ix + iw + 4, iy + ih + 4, ix + iw + 4, iy + ih + 4 - c);
  }

  private buildAmbientParticles(room: RoomDef): void {
    if (useGameStore.getState().settings.reducedMotion) return;
    const emitter = this.add.particles(0, 0, TEX.spark, {
      x: { min: TILE, max: this.worldW - TILE },
      y: this.worldH - TILE,
      lifespan: 5200,
      speedY: { min: -22, max: -46 },
      speedX: { min: -8, max: 8 },
      scale: { start: 0.5, end: 0 },
      alpha: { start: 0.5, end: 0 },
      frequency: 420,
      tint: accentHex(room.accent),
      blendMode: Phaser.BlendModes.ADD,
    });
    emitter.setDepth(1);
    this.roomLayer.add(emitter);
    this.emitter = emitter;
  }

  private tileCenter(gx: number, gy: number): { x: number; y: number } {
    return {
      x: (gx + 1) * TILE + TILE / 2,
      y: (gy + 1) * TILE + TILE / 2,
    };
  }

  private buildInteractables(room: RoomDef): void {
    for (const def of room.interactables) {
      const { x, y } = this.tileCenter(def.gx, def.gy);
      const accent = accentHex(def.accent ?? room.accent);

      const ring = this.add.image(0, 0, TEX.ring);
      ring.setTint(accent);
      ring.setAlpha(0.0);
      ring.setBlendMode(Phaser.BlendModes.ADD);

      const glowImg = this.add.image(0, 0, TEX.glow);
      glowImg.setTint(accent);
      glowImg.setAlpha(0.25);
      glowImg.setScale(0.7);
      glowImg.setBlendMode(Phaser.BlendModes.ADD);

      const base = this.add.graphics();

      const glyph = this.add
        .text(0, 0, GLYPHS[def.type], {
          fontFamily: "monospace",
          fontSize: "22px",
          color: "#ffffff",
          fontStyle: "bold",
        })
        .setOrigin(0.5);

      const label = this.add
        .text(0, TILE * 0.75, def.label, {
          fontFamily: "monospace",
          fontSize: "13px",
          color: "#ffffff",
          backgroundColor: "rgba(5,5,10,0.85)",
          padding: { x: 6, y: 3 },
          align: "center",
        })
        .setOrigin(0.5, 0)
        .setVisible(false);

      const container = this.add.container(x, y, [glowImg, ring, base, glyph, label]);
      container.setDepth(5);
      this.roomLayer.add(container);

      const entry: Entry = { def, container, base, glyph, label, ring, px: x, py: y, cleared: false };
      this.drawEntryBase(entry, accent, "normal");
      this.entries.push(entry);

      if (useGameStore.getState().settings.reducedMotion === false) {
        this.tweens.add({
          targets: glowImg,
          alpha: { from: 0.18, to: 0.4 },
          duration: 1600,
          yoyo: true,
          repeat: -1,
          delay: Phaser.Math.Between(0, 800),
        });
      }
    }
  }

  private drawEntryBase(entry: Entry, accent: number, state: "normal" | "cleared" | "locked"): void {
    const g = entry.base;
    g.clear();
    const size = TILE * 0.82;
    const half = size / 2;
    const fill = state === "locked" ? 0x0c0c12 : COLORS.wall;
    const line = state === "cleared" ? COLORS.lime : accent;
    g.fillStyle(fill, state === "locked" ? 0.6 : 0.95);
    g.fillRoundedRect(-half, -half, size, size, 8);
    g.lineStyle(2.5, line, state === "locked" ? 0.4 : 1);
    g.strokeRoundedRect(-half, -half, size, size, 8);
    entry.glyph.setColor(
      state === "locked" ? "#555" : state === "cleared" ? "#7cfc00" : "#ffffff",
    );
  }

  private refreshInteractables(): void {
    const state = useGameStore.getState();
    for (const entry of this.entries) {
      const { def } = entry;
      const accent = accentHex(def.accent ?? getRoom(this.currentRoomId).accent);

      // Interactables that appear only after an unlock (codex chests).
      if (def.requires) {
        const reqKey = `${def.requires.type}:${def.requires.id}`;
        const available = Boolean(state.unlocked[reqKey]);
        entry.container.setVisible(available);
      }

      // Challenge portals that have been beaten show as cleared.
      if (def.action.kind === "challenge") {
        const key = `${def.action.unlocks.type}:${def.action.unlocks.id}`;
        entry.cleared = Boolean(state.unlocked[key]);
        this.drawEntryBase(entry, accent, entry.cleared ? "cleared" : "normal");
      }
    }
  }

  // ------------------------------ player ---------------------------------

  private buildPlayer(room: RoomDef): void {
    const { x, y } = this.tileCenter(room.spawn.gx, room.spawn.gy);

    const glow = this.add.image(x, y, TEX.glow);
    glow.setTint(accentHex(room.accent));
    glow.setScale(1.4);
    glow.setAlpha(0.5);
    glow.setBlendMode(Phaser.BlendModes.ADD);
    glow.setDepth(9);
    this.roomLayer.add(glow);
    this.playerGlow = glow;

    const player = this.physics.add.image(x, y, TEX.player);
    player.setDepth(10);
    player.setCircle(16);
    player.setDamping(true);
    player.setDrag(0.0001);
    player.setCollideWorldBounds(true);
    this.roomLayer.add(player);
    this.player = player;

    if (!useGameStore.getState().settings.reducedMotion) {
      this.tweens.add({
        targets: player,
        scale: { from: 0.94, to: 1.06 },
        duration: 900,
        yoyo: true,
        repeat: -1,
      });
    }
  }

  // ------------------------------ camera ---------------------------------

  private fitCamera(): void {
    const cam = this.cameras.main;
    const vw = this.scale.width;
    const vh = this.scale.height;
    if (!vw || !vh) return;
    const pad = 48;
    const zoom = Phaser.Math.Clamp(
      Math.min((vw - pad) / this.worldW, (vh - pad) / this.worldH),
      0.55,
      1.4,
    );
    cam.setZoom(zoom);

    const fits = this.worldW * zoom <= vw && this.worldH * zoom <= vh;
    if (fits || !this.player) {
      cam.stopFollow();
      cam.removeBounds();
      cam.centerOn(this.worldW / 2, this.worldH / 2);
    } else {
      cam.setBounds(0, 0, this.worldW, this.worldH);
      cam.startFollow(this.player, true, 0.16, 0.16);
    }
  }

  // ------------------------------ input ----------------------------------

  private attachKeyboard(): void {
    const isTypingTarget = (t: EventTarget | null): boolean => {
      const el = t as HTMLElement | null;
      if (!el) return false;
      const tag = el.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || el.isContentEditable;
    };

    const down = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return;
      if (selectInputBlocked(useGameStore.getState())) return;
      switch (e.key.toLowerCase()) {
        case "arrowup":
        case "w":
          input.setDir("up", true);
          e.preventDefault();
          break;
        case "arrowdown":
        case "s":
          input.setDir("down", true);
          e.preventDefault();
          break;
        case "arrowleft":
        case "a":
          input.setDir("left", true);
          e.preventDefault();
          break;
        case "arrowright":
        case "d":
          input.setDir("right", true);
          e.preventDefault();
          break;
        case "e":
        case " ":
          input.queueInteract();
          e.preventDefault();
          break;
      }
    };

    const up = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case "arrowup":
        case "w":
          input.setDir("up", false);
          break;
        case "arrowdown":
        case "s":
          input.setDir("down", false);
          break;
        case "arrowleft":
        case "a":
          input.setDir("left", false);
          break;
        case "arrowright":
        case "d":
          input.setDir("right", false);
          break;
      }
    };

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    this.keyHandlers.push(["keydown", down as EventListener]);
    this.keyHandlers.push(["keyup", up as EventListener]);
  }

  // ------------------------------ update ---------------------------------

  update(_time: number, deltaMs: number): void {
    const state = useGameStore.getState();
    const player = this.player;
    if (!player) return;

    const body = player.body as Phaser.Physics.Arcade.Body;
    const blocked = selectInputBlocked(state);

    if (blocked) {
      body.setVelocity(0, 0);
      input.reset();
    } else {
      let vx = 0;
      let vy = 0;
      if (input.left) vx -= 1;
      if (input.right) vx += 1;
      if (input.up) vy -= 1;
      if (input.down) vy += 1;
      if (vx !== 0 && vy !== 0) {
        const inv = 1 / Math.sqrt(2);
        vx *= inv;
        vy *= inv;
      }
      body.setVelocity(vx * SPEED, vy * SPEED);

      // advance the run timer at ~4Hz to avoid 60fps store churn
      this.timeAcc += deltaMs;
      if (this.timeAcc >= 250) {
        state.tick(this.timeAcc);
        this.timeAcc = 0;
      }

      this.updateProximity();

      if (input.consumeInteract() && this.nearest) {
        this.interactWith(this.nearest);
      }
    }

    if (this.playerGlow) {
      this.playerGlow.setPosition(player.x, player.y);
    }
  }

  private updateProximity(): void {
    const player = this.player;
    if (!player) return;
    let best: Entry | null = null;
    let bestDist = INTERACT_RADIUS;
    for (const entry of this.entries) {
      if (!entry.container.visible) continue;
      const d = Phaser.Math.Distance.Between(player.x, player.y, entry.px, entry.py);
      if (d < bestDist) {
        bestDist = d;
        best = entry;
      }
    }
    if (best !== this.nearest) {
      if (this.nearest) {
        this.nearest.label.setVisible(false);
        this.nearest.ring.setAlpha(0);
      }
      this.nearest = best;
      if (best) {
        best.label.setText(`${best.def.label}\n[ E ]`).setVisible(true);
        best.ring.setAlpha(0.9);
        this.tweens.add({ targets: best.ring, scale: { from: 0.7, to: 0.85 }, duration: 260 });
      }
    }
  }

  private interactWith(entry: Entry): void {
    const store = useGameStore.getState();
    const a = entry.def.action;
    switch (a.kind) {
      case "travel":
        gameBus.emit("sfx", { name: "door" });
        store.travelTo(a.target);
        break;
      case "dialog":
        gameBus.emit("sfx", { name: "interact" });
        store.openDialog({ speaker: a.speaker, lines: a.lines });
        break;
      case "reveal":
        gameBus.emit("sfx", { name: "unlock" });
        store.openCaseStudy(a.unlock);
        break;
      case "link":
        gameBus.emit("sfx", { name: "interact" });
        store.openDialog({
          speaker: "The Gate",
          lines: [a.label],
          link: { url: a.url, label: a.label },
        });
        break;
      case "leaderboard":
        gameBus.emit("sfx", { name: "select" });
        store.openLeaderboard();
        break;
      case "finish":
        gameBus.emit("sfx", { name: "finish" });
        store.finishRun();
        break;
      case "challenge": {
        const key = `${a.unlocks.type}:${a.unlocks.id}`;
        if (store.unlocked[key]) {
          gameBus.emit("sfx", { name: "unlock" });
          store.openCaseStudy(a.unlocks);
        } else {
          gameBus.emit("sfx", { name: "interact" });
          store.requestChallenge({
            challengeId: a.challengeId,
            unlocks: a.unlocks,
            speaker: a.speaker,
          });
        }
        break;
      }
    }
  }

  // ------------------------------ cleanup --------------------------------

  private cleanup(): void {
    this.scale.off("resize", this.fitCamera, this);
    for (const unsub of this.unsubs) unsub();
    this.unsubs = [];
    for (const [type, handler] of this.keyHandlers) {
      window.removeEventListener(type, handler);
    }
    this.keyHandlers = [];
    input.reset();
  }
}
