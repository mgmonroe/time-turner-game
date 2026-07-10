import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COLLISION_DISTANCE,
  GHOST_ACTIVE_GRACE_TICKS,
  GHOST_APPEAR_DELAY_TICKS,
  PLAYER_SIZE,
  RETURN_TOLERANCE,
  RETURN_WINDOW_TICKS,
  START_POSITION,
  VISION_HALF_ANGLE,
  VISION_RANGE,
} from "./constants";
import { Ghost } from "./Ghost";
import type { InputManager } from "./InputManager";
import { Player } from "./Player";
import { Recorder } from "./Recorder";
import { distance, type Phase, type Sample } from "./types";
import { drawCone, isPointInCone } from "./Vision";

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
  // The position the first pass was at when R was pressed — the second
  // pass must return here, not to the scene's original start.
  private rewindTarget: Sample = { ...START_POSITION, facing: 0 };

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
    this.recorder.record(this.player.sample);
    this.tick++;

    if (input.wasJustPressed("r")) {
      this.startSecondPass();
    }
  }

  private startSecondPass(): void {
    this.recordedLength = this.recorder.length;
    this.rewindTarget = this.recorder.at(this.recordedLength - 1) ?? { ...START_POSITION, facing: 0 };
    this.phase = "second-pass";
    this.tick = 0;
    this.player.teleportTo(START_POSITION);
  }

  private updateSecondPass(input: InputManager, dtSeconds: number): void {
    this.player.update(input, dtSeconds);
    this.tick++;

    // The ghost hasn't "arrived" yet — the player gets a head start to move
    // away from the shared spawn point before their past self shows up.
    const ghostTick = this.tick - GHOST_APPEAR_DELAY_TICKS;
    if (ghostTick < 0) return;

    // Once the ghost's replay has actually finished, it has "caught up to
    // now" and vanishes — it's no longer a hazard to collide with or be
    // seen by, which matters because the return target is exactly where it
    // ends up.
    if (ghostTick > GHOST_ACTIVE_GRACE_TICKS && ghostTick < this.recordedLength) {
      const ghostSample = this.ghost.sampleAt(ghostTick);
      if (ghostSample) {
        if (distance(this.player.position, ghostSample) < COLLISION_DISTANCE) {
          this.triggerParadox("Paradox: you collided with your own echo.");
          return;
        }
        if (isPointInCone(ghostSample, ghostSample.facing, this.player.position, VISION_HALF_ANGLE, VISION_RANGE)) {
          this.triggerParadox("Paradox: your echo saw you.");
          return;
        }
      }
    }

    // The ghost has reached the return spot and vanished back into the
    // timeline. The player now has a real window to physically get there
    // themselves and close the loop.
    if (ghostTick >= this.recordedLength) {
      if (distance(this.player.position, this.rewindTarget) <= RETURN_TOLERANCE) {
        this.phase = "success";
        this.message = "Loop closed. Officially, nothing ever happened.";
        return;
      }
      const closingTick = ghostTick - this.recordedLength;
      if (closingTick >= RETURN_WINDOW_TICKS) {
        this.triggerParadox("Paradox: you failed to return to the point where you rewound, in time.");
      }
    }
  }

  private triggerParadox(reason: string): void {
    this.phase = "paradox";
    this.message = reason;
  }

  /** Only meaningful during second-pass — first pass has no time limit. */
  get loopTicksRemaining(): number {
    return GHOST_APPEAR_DELAY_TICKS + this.recordedLength + RETURN_WINDOW_TICKS - this.tick;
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

    const inSecondPassOrLater = this.phase === "second-pass" || this.phase === "success" || this.phase === "paradox";

    if (inSecondPassOrLater) {
      ctx.strokeStyle = "#ffd54f";
      ctx.strokeRect(
        this.rewindTarget.x - PLAYER_SIZE / 2 - 4,
        this.rewindTarget.y - PLAYER_SIZE / 2 - 4,
        PLAYER_SIZE + 8,
        PLAYER_SIZE + 8,
      );
    }

    const ghostTick = this.tick - GHOST_APPEAR_DELAY_TICKS;
    if (inSecondPassOrLater && ghostTick >= 0 && ghostTick < this.recordedLength) {
      this.ghost.draw(ctx, ghostTick);
    }

    if (this.phase !== "paradox") {
      const playerConeColor = this.phase === "first-pass" ? "rgba(77, 208, 225, 0.12)" : "rgba(255, 213, 79, 0.12)";
      drawCone(ctx, this.player.position, this.player.facing, VISION_HALF_ANGLE, VISION_RANGE, playerConeColor);
    }

    const color = this.phase === "paradox" ? "#ef5350" : this.phase === "first-pass" ? "#4dd0e1" : "#ffd54f";
    this.player.draw(ctx, color);
  }
}
