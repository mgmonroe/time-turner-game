import type { Vec2 } from "./types";

/**
 * Logs one position sample per tick during a first pass. Once the pass ends
 * this becomes the fixed, unchangeable record that the ghost replays.
 */
export class Recorder {
  private samples: Vec2[] = [];

  record(pos: Vec2): void {
    this.samples.push({ x: pos.x, y: pos.y });
  }

  at(tick: number): Vec2 | undefined {
    return this.samples[tick];
  }

  get length(): number {
    return this.samples.length;
  }
}
