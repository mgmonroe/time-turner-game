import { PLAYER_SIZE, TROLL_NEUTRALIZED_ALPHA, VISION_HALF_ANGLE, VISION_RANGE } from "./constants";
import { drawLabel } from "./Draw";
import type { Vec2 } from "./types";
import { drawCone } from "./Vision";

/** A stationary hazard. Its cone is only a threat while `active`. */
export class Troll {
  readonly position: Vec2;
  readonly facing: number;

  constructor(position: Vec2, facing: number) {
    this.position = position;
    this.facing = facing;
  }

  draw(ctx: CanvasRenderingContext2D, active: boolean): void {
    if (active) {
      drawCone(ctx, this.position, this.facing, VISION_HALF_ANGLE, VISION_RANGE, "rgba(239, 83, 80, 0.15)");
    }

    ctx.globalAlpha = active ? 1 : TROLL_NEUTRALIZED_ALPHA;
    ctx.fillStyle = "#8b3a3a";
    ctx.fillRect(
      this.position.x - PLAYER_SIZE / 2,
      this.position.y - PLAYER_SIZE / 2,
      PLAYER_SIZE,
      PLAYER_SIZE,
    );
    ctx.globalAlpha = 1;

    drawLabel(ctx, this.position, active ? "Troll" : "Troll (neutralized)");
  }
}
