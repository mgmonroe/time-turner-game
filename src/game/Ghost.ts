import { PLAYER_SIZE } from "./constants";
import type { Recorder } from "./Recorder";
import type { Vec2 } from "./types";

/** Replays a completed first-pass recording, tick for tick, in lockstep. */
export class Ghost {
  private recorder: Recorder;

  constructor(recorder: Recorder) {
    this.recorder = recorder;
  }

  positionAt(tick: number): Vec2 | undefined {
    return this.recorder.at(tick);
  }

  draw(ctx: CanvasRenderingContext2D, tick: number): void {
    const pos = this.positionAt(tick);
    if (!pos) return;
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = "#8a7fff";
    ctx.fillRect(pos.x - PLAYER_SIZE / 2, pos.y - PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE);
    ctx.globalAlpha = 1;
  }
}
