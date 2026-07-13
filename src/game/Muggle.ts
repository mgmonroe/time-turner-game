import { CANVAS_WIDTH, EVENT_POINT_POSITION, MUGGLE_SPEED, PLAYER_SIZE, VISION_HALF_ANGLE, VISION_RANGE } from "./constants";
import { drawLabel } from "./Draw";
import type { Vec2 } from "./types";
import { drawCone } from "./Vision";

// Where the Muggle's advance halts while the bridge is out -- its leading
// edge stops just short of the bridge marker rather than overlapping it.
const BRIDGE_STOP_X = EVENT_POINT_POSITION.x - PLAYER_SIZE;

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
    // No lower bound -- the Muggle starts off-screen to the left on purpose
    // and should walk smoothly into view, not snap in on its first tick.
    // While the bridge is out, it can't cross -- it just halts there
    // (still a live hazard, cone and all) until the bridge is repaired,
    // then resumes from wherever it stopped.
    const maxX = bridgeCrossable ? CANVAS_WIDTH : Math.min(CANVAS_WIDTH, BRIDGE_STOP_X);
    this.x = Math.min(this.x + Math.cos(this.facing) * MUGGLE_SPEED * dtSeconds, maxX);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawCone(ctx, this.position, this.facing, VISION_HALF_ANGLE, VISION_RANGE, "rgba(255, 213, 79, 0.15)");
    ctx.fillStyle = "#c9a876";
    ctx.fillRect(this.x - PLAYER_SIZE / 2, this.y - PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE);
    drawLabel(ctx, this.position, "Muggle");
  }
}
