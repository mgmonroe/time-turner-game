import type { Sample } from "./types";

/**
 * Logs one position+facing sample per tick during a first pass. Once the
 * pass ends this becomes the fixed, unchangeable record that the ghost
 * replays.
 */
export class Recorder {
  private samples: Sample[] = [];

  record(sample: Sample): void {
    this.samples.push({ x: sample.x, y: sample.y, facing: sample.facing });
  }

  at(tick: number): Sample | undefined {
    return this.samples[tick];
  }

  get length(): number {
    return this.samples.length;
  }
}
