import { CANVAS_WIDTH, MUGGLE_SPEED, PLAYER_SIZE, VISION_HALF_ANGLE, VISION_RANGE } from "./constants";
import { drawLabel } from "./Draw";
import type { Vec2 } from "./types";
import { drawCone } from "./Vision";

/** A moving hazard on a fixed path -- constant velocity, no input, never recorded. */
export class Muggle {
  x: number;
  y: number;
  readonly facing: number;

  constructor(pos: Vec2, facing: number) {
    this.x = pos.x;
    this.y = pos.y;
    this.facing = facing;
  }

  get position(): Vec2 {
    return { x: this.x, y: this.y };
  }

  update(dtSeconds: number): void {
    // No lower bound -- the Muggle starts off-screen to the left on purpose
    // and should walk smoothly into view, not snap in on its first tick.
    this.x = Math.min(this.x + Math.cos(this.facing) * MUGGLE_SPEED * dtSeconds, CANVAS_WIDTH);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawCone(ctx, this.position, this.facing, VISION_HALF_ANGLE, VISION_RANGE, "rgba(255, 213, 79, 0.15)");
    ctx.fillStyle = "#c9a876";
    ctx.fillRect(this.x - PLAYER_SIZE / 2, this.y - PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE);
    drawLabel(ctx, this.position, "Muggle");
  }
}
