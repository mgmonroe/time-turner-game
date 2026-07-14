import { CANVAS_WIDTH, EVENT_POINT_POSITION, MUGGLE_SPEED, PLAYER_SIZE, VISION_HALF_ANGLE, VISION_RANGE } from "./constants";
import { drawLabel } from "./Draw";
import type { Vec2 } from "./types";
import { drawCone } from "./Vision";

// Where the Muggle's advance halts while the bridge is out -- its leading
// edge stops just short of the bridge marker rather than overlapping it,
// approaching from either side.
const BRIDGE_STOP_X_FROM_LEFT = EVENT_POINT_POSITION.x - PLAYER_SIZE;
const BRIDGE_STOP_X_FROM_RIGHT = EVENT_POINT_POSITION.x + PLAYER_SIZE;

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

  update(dtSeconds: number, bridgeCrossable: boolean): void {
    // Only clamp the bound in the direction of travel -- the Muggle starts
    // off-screen (on whichever side is opposite its direction of travel) on
    // purpose and should walk smoothly into view, not snap in on its first
    // tick because the *other* bound clamped it early.
    // While the bridge is out, it can't cross -- it just halts there
    // (still a live hazard, cone and all) until the bridge is repaired,
    // then resumes from wherever it stopped.
    const step = Math.cos(this.facing) * MUGGLE_SPEED * dtSeconds;
    const nextX = this.x + step;
    if (step >= 0) {
      const maxX = bridgeCrossable ? CANVAS_WIDTH : Math.min(CANVAS_WIDTH, BRIDGE_STOP_X_FROM_LEFT);
      this.x = Math.min(nextX, maxX);
    } else {
      const minX = bridgeCrossable ? 0 : Math.max(0, BRIDGE_STOP_X_FROM_RIGHT);
      this.x = Math.max(nextX, minX);
    }
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawCone(ctx, this.position, this.facing, VISION_HALF_ANGLE, VISION_RANGE, "rgba(255, 213, 79, 0.15)");
    ctx.fillStyle = "#c9a876";
    ctx.fillRect(this.x - PLAYER_SIZE / 2, this.y - PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE);
    drawLabel(ctx, this.position, "Muggle");
  }
}
