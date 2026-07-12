import { PLAYER_SIZE, VISION_HALF_ANGLE, VISION_RANGE } from "./constants";
import { drawLabel } from "./Draw";
import type { Recorder } from "./Recorder";
import type { Sample } from "./types";
import { drawCone } from "./Vision";

/** Replays a completed first-pass recording, tick for tick, in lockstep. */
export class Ghost {
  private recorder: Recorder;

  constructor(recorder: Recorder) {
    this.recorder = recorder;
  }

  sampleAt(tick: number): Sample | undefined {
    return this.recorder.at(tick);
  }

  draw(ctx: CanvasRenderingContext2D, tick: number): void {
    const sample = this.sampleAt(tick);
    if (!sample) return;

    drawCone(ctx, sample, sample.facing, VISION_HALF_ANGLE, VISION_RANGE, "rgba(138, 127, 255, 0.15)");

    ctx.globalAlpha = 0.45;
    ctx.fillStyle = "#8a7fff";
    ctx.fillRect(sample.x - PLAYER_SIZE / 2, sample.y - PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE);
    ctx.globalAlpha = 1;
    drawLabel(ctx, sample, "Ghost");
  }
}
