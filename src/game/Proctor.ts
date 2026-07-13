import { CANVAS_WIDTH, EVENT_POINT_POSITION, PLAYER_SIZE, PROCTOR_SPEED, VISION_HALF_ANGLE, VISION_RANGE } from "./constants";
import { drawLabel } from "./Draw";
import type { Vec2 } from "./types";
import { drawCone } from "./Vision";

// Where the Proctor's advance halts while the walkway is out -- their leading
// edge stops just short of the walkway marker rather than overlapping it.
const WALKWAY_STOP_X = EVENT_POINT_POSITION.x - PLAYER_SIZE;

/** A moving hazard on a fixed patrol route -- constant velocity, no input, never recorded. */
export class Proctor {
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

  update(dtSeconds: number, walkwayCrossable: boolean): void {
    // No lower bound -- the Proctor starts off-screen to the left on purpose
    // and should walk smoothly into view, not snap in on their first tick.
    // While the walkway is out, they can't cross -- they just halt there
    // (still a live hazard, cone and all) until it's repaired, then resume
    // from wherever they stopped.
    const maxX = walkwayCrossable ? CANVAS_WIDTH : Math.min(CANVAS_WIDTH, WALKWAY_STOP_X);
    this.x = Math.min(this.x + Math.cos(this.facing) * PROCTOR_SPEED * dtSeconds, maxX);
  }

  draw(ctx: CanvasRenderingContext2D): void {
    drawCone(ctx, this.position, this.facing, VISION_HALF_ANGLE, VISION_RANGE, "rgba(255, 213, 79, 0.15)");
    ctx.fillStyle = "#c9a876";
    ctx.fillRect(this.x - PLAYER_SIZE / 2, this.y - PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE);
    drawLabel(ctx, this.position, "Proctor");
  }
}
