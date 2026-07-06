// Unified input state fed by BOTH the keyboard (handled in WorldScene) and the
// on-screen mobile controls (handled by a React overlay). The scene reads this
// singleton every frame so touch and keyboard behave identically.

export interface DirectionState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

class InputState {
  up = false;
  down = false;
  left = false;
  right = false;
  private interactQueued = false;

  setDir(dir: keyof DirectionState, on: boolean): void {
    this[dir] = on;
  }

  /** Set an analog-ish vector from a virtual joystick (values in [-1, 1]). */
  setVector(x: number, y: number): void {
    const dead = 0.28;
    this.left = x < -dead;
    this.right = x > dead;
    this.up = y < -dead;
    this.down = y > dead;
  }

  queueInteract(): void {
    this.interactQueued = true;
  }

  consumeInteract(): boolean {
    const v = this.interactQueued;
    this.interactQueued = false;
    return v;
  }

  reset(): void {
    this.up = this.down = this.left = this.right = false;
    this.interactQueued = false;
  }
}

export const input = new InputState();
