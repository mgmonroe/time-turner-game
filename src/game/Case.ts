import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COLLISION_DISTANCE,
  COLLISION_GRACE_TICKS,
  MAX_LOOP_TICKS,
  PLAYER_SIZE,
  RETURN_TOLERANCE,
  START_POSITION,
} from "./constants";
import { Ghost } from "./Ghost";
import type { InputManager } from "./InputManager";
import { Player } from "./Player";
import { Recorder } from "./Recorder";
import { distance, type Phase } from "./types";

/**
 * Orchestrates one case's loop: First Pass -> Rewind -> Second Pass ->
 * Resolution, enforcing the three foundational rules. No case-specific
 * objective yet — this is the bare mechanic the rest of the game builds on.
 */
export class Case {
  phase: Phase = "first-pass";
  tick = 0;
  message = "";

  readonly player: Player;
  private readonly recorder = new Recorder();
  private readonly ghost: Ghost;
  private recordedLength = 0;

  constructor() {
    this.player = new Player(START_POSITION);
    this.ghost = new Ghost(this.recorder);
  }

  update(input: InputManager, dtSeconds: number): void {
    if (this.phase === "first-pass") {
      this.updateFirstPass(input, dtSeconds);
    } else if (this.phase === "second-pass") {
      this.updateSecondPass(input, dtSeconds);
    }
  }

  private updateFirstPass(input: InputManager, dtSeconds: number): void {
    this.player.update(input, dtSeconds);
    this.recorder.record(this.player.position);
    this.tick++;

    const wantsRewind = input.wasJustPressed("r");
    if (wantsRewind || this.tick >= MAX_LOOP_TICKS) {
      this.startSecondPass();
    }
  }

  private startSecondPass(): void {
    this.recordedLength = this.recorder.length;
    this.phase = "second-pass";
    this.tick = 0;
    this.player.teleportTo(START_POSITION);
  }

  private updateSecondPass(input: InputManager, dtSeconds: number): void {
    this.player.update(input, dtSeconds);
    this.tick++;

    if (this.tick > COLLISION_GRACE_TICKS) {
      const ghostPos = this.ghost.positionAt(Math.min(this.tick, this.recordedLength - 1));
      if (ghostPos && distance(this.player.position, ghostPos) < COLLISION_DISTANCE) {
        this.triggerParadox("Paradox: you collided with your own echo.");
        return;
      }
    }

    if (this.tick >= this.recordedLength) {
      if (distance(this.player.position, START_POSITION) <= RETURN_TOLERANCE) {
        this.phase = "success";
        this.message = "Loop closed. Officially, nothing ever happened.";
      } else {
        this.triggerParadox("Paradox: you failed to return to your starting point in time.");
      }
    }
  }

  private triggerParadox(reason: string): void {
    this.phase = "paradox";
    this.message = reason;
  }

  get loopTicksRemaining(): number {
    return this.phase === "first-pass" ? MAX_LOOP_TICKS - this.tick : this.recordedLength - this.tick;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    ctx.strokeStyle = "#555";
    ctx.strokeRect(
      START_POSITION.x - PLAYER_SIZE / 2 - 4,
      START_POSITION.y - PLAYER_SIZE / 2 - 4,
      PLAYER_SIZE + 8,
      PLAYER_SIZE + 8,
    );

    if (this.phase === "second-pass" || this.phase === "success" || this.phase === "paradox") {
      this.ghost.draw(ctx, Math.min(this.tick, this.recordedLength - 1));
    }

    const color = this.phase === "paradox" ? "#ef5350" : this.phase === "first-pass" ? "#4dd0e1" : "#ffd54f";
    this.player.draw(ctx, color);
  }
}
