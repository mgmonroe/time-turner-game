import { CANVAS_HEIGHT, CANVAS_WIDTH, PLAYER_SIZE, PLAYER_SPEED, WALLS } from "./constants";
import { clamp, type Sample, type Vec2 } from "./types";
import type { InputManager } from "./InputManager";
import { drawLabel } from "./Draw";
import { moveAgainstWalls } from "./Collision";

export class Player {
  x: number;
  y: number;
  facing = 0;

  constructor(pos: Vec2) {
    this.x = pos.x;
    this.y = pos.y;
  }

  get position(): Vec2 {
    return { x: this.x, y: this.y };
  }

  // trollAction defaults to "none" here — Case knows whether a troll spell
  // was actually cast this tick and overrides it when recording.
  get sample(): Sample {
    return { x: this.x, y: this.y, facing: this.facing, trollAction: "none" };
  }

  teleportTo(pos: Vec2): void {
    this.x = pos.x;
    this.y = pos.y;
    this.facing = 0;
  }

  update(input: InputManager, dtSeconds: number): void {
    let dx = 0;
    let dy = 0;
    if (input.isDown("arrowup") || input.isDown("w")) dy -= 1;
    if (input.isDown("arrowdown") || input.isDown("s")) dy += 1;
    if (input.isDown("arrowleft") || input.isDown("a")) dx -= 1;
    if (input.isDown("arrowright") || input.isDown("d")) dx += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.sqrt(2);
      dx *= inv;
      dy *= inv;
    }

    if (dx !== 0 || dy !== 0) {
      this.facing = Math.atan2(dy, dx);
    }

    const moved = moveAgainstWalls(
      this.position,
      PLAYER_SIZE,
      dx * PLAYER_SPEED * dtSeconds,
      dy * PLAYER_SPEED * dtSeconds,
      WALLS,
    );
    this.x = clamp(moved.x, PLAYER_SIZE / 2, CANVAS_WIDTH - PLAYER_SIZE / 2);
    this.y = clamp(moved.y, PLAYER_SIZE / 2, CANVAS_HEIGHT - PLAYER_SIZE / 2);
  }

  draw(ctx: CanvasRenderingContext2D, color: string): void {
    ctx.fillStyle = color;
    ctx.fillRect(this.x - PLAYER_SIZE / 2, this.y - PLAYER_SIZE / 2, PLAYER_SIZE, PLAYER_SIZE);
    drawLabel(ctx, this.position, "You");
  }
}
