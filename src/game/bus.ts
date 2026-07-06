// A tiny typed event bus for transient, fire-and-forget cues that don't belong
// in persistent state (sound effects, screen shake, toasts). Both Phaser scenes
// and React components import this singleton.

export type SfxName =
  | "step"
  | "interact"
  | "door"
  | "unlock"
  | "win"
  | "lose"
  | "hurt"
  | "select"
  | "finish";

export interface BusEvents {
  sfx: { name: SfxName };
  toast: { text: string; tone?: "info" | "good" | "bad" };
  shake: { intensity?: number };
}

type Handler<T> = (payload: T) => void;

class GameBus {
  private handlers = new Map<keyof BusEvents, Set<Handler<unknown>>>();

  on<K extends keyof BusEvents>(event: K, handler: Handler<BusEvents[K]>): () => void {
    let set = this.handlers.get(event);
    if (!set) {
      set = new Set();
      this.handlers.set(event, set);
    }
    set.add(handler as Handler<unknown>);
    return () => this.off(event, handler);
  }

  off<K extends keyof BusEvents>(event: K, handler: Handler<BusEvents[K]>): void {
    this.handlers.get(event)?.delete(handler as Handler<unknown>);
  }

  emit<K extends keyof BusEvents>(event: K, payload: BusEvents[K]): void {
    this.handlers.get(event)?.forEach((h) => (h as Handler<BusEvents[K]>)(payload));
  }
}

export const gameBus = new GameBus();
