import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COLLISION_DISTANCE,
  DISRUPT_COLOR,
  EFFECT_DURATION_TICKS,
  EVENT_POINT_POSITION,
  GHOST_ACTIVE_GRACE_TICKS,
  GHOST_APPEAR_DELAY_TICKS,
  INTERACT_KEY,
  LOUD_ALERT_RADIUS,
  MUFFLE_COLOR,
  MUFFLE_DURATION_TICKS,
  PLAYER_SIZE,
  PROCTOR_FACING,
  PROCTOR_START_POSITION,
  REPAIR_COLOR,
  RETURN_TOLERANCE,
  RETURN_WINDOW_TICKS,
  SENTINEL_DISRUPT_KEY,
  SENTINEL_FACING,
  SENTINEL_MUFFLE_KEY,
  SENTINEL_POSITION,
  START_POSITION,
  VISION_HALF_ANGLE,
  VISION_RANGE,
  WALKWAY_REVEAL_LEAD_RANGE,
} from "./constants";
import { drawLabel, drawPulse } from "./Draw";
import { Ghost } from "./Ghost";
import type { InputManager } from "./InputManager";
import { Player } from "./Player";
import { Proctor } from "./Proctor";
import { Recorder } from "./Recorder";
import { Sentinel } from "./Sentinel";
import { distance, type Phase, type Sample, type SentinelAction, type Vec2 } from "./types";
import { drawCone, isPointInCone } from "./Vision";

interface Effect {
  position: Vec2;
  color: string;
  startTick: number;
}

/**
 * Orchestrates "The Apprentice's Trial": First Pass -> Rewind -> Second Pass ->
 * Resolution, enforcing the three foundational rules plus this job's own
 * objective. First pass is genuinely solvable (neutralize the Sentinel);
 * second pass is the real puzzle (repair the walkway unseen by the ghost,
 * the Sentinel, and the Proctor, then return in time).
 */
export class Case {
  phase: Phase = "first-pass";
  tick = 0;
  message = "";

  readonly player: Player;
  private readonly recorder = new Recorder();
  private readonly ghost: Ghost;
  private readonly sentinel = new Sentinel(SENTINEL_POSITION, SENTINEL_FACING);
  private proctor = new Proctor(PROCTOR_START_POSITION, PROCTOR_FACING);
  private recordedLength = 0;
  // The position the first pass was at when R was pressed — the second
  // pass must return here, not to the vault's entry point.
  private rewindTarget: Sample = { ...START_POSITION, facing: 0, sentinelAction: "none" };

  private sentinelActive = true;
  private sentinelReactivateAtTick: number | null = null;
  private walkwayRepaired = false;
  private effects: Effect[] = [];

  // First-pass-only bookkeeping: whether the Sentinel has been dealt with yet
  // (the race the Proctor must not win), and whether the walkway has flipped
  // from looking collapsed to looking repaired yet (a scripted cue, not
  // something the player can act on during first pass -- Reparo stays
  // second-pass-only).
  private firstPassSentinelHandled = false;
  private firstPassWalkwayRevealed = false;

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
    this.effects = this.effects.filter((e) => this.tick - e.startTick < EFFECT_DURATION_TICKS);
    this.proctor.update(dtSeconds, this.firstPassWalkwayRevealed);

    let sentinelAction: SentinelAction = "none";
    if (isPointInCone(this.player.position, this.player.facing, SENTINEL_POSITION, VISION_HALF_ANGLE, VISION_RANGE)) {
      if (input.wasJustPressed(SENTINEL_DISRUPT_KEY)) sentinelAction = "disrupt";
      else if (input.wasJustPressed(SENTINEL_MUFFLE_KEY)) sentinelAction = "muffle";
    }
    if (sentinelAction !== "none") {
      this.firstPassSentinelHandled = true;
      this.effects.push({
        position: SENTINEL_POSITION,
        color: sentinelAction === "disrupt" ? DISRUPT_COLOR : MUFFLE_COLOR,
        startTick: this.tick,
      });
    }

    // The race: the Sentinel must be dealt with before the Proctor notices it.
    if (
      !this.firstPassSentinelHandled &&
      isPointInCone(this.proctor.position, this.proctor.facing, SENTINEL_POSITION, VISION_HALF_ANGLE, VISION_RANGE)
    ) {
      this.triggerParadox("Paradox: the Proctor's rounds reached the Sentinel before it was disarmed.");
      return;
    }

    // A scripted reveal, not a consequence of anything the player did here --
    // the walkway visibly flips to looking repaired just before the Proctor
    // would be able to see it, so the player learns the timing they'll
    // need to beat later (in second pass, for real).
    if (
      !this.firstPassWalkwayRevealed &&
      isPointInCone(this.proctor.position, this.proctor.facing, EVENT_POINT_POSITION, VISION_HALF_ANGLE, WALKWAY_REVEAL_LEAD_RANGE)
    ) {
      this.firstPassWalkwayRevealed = true;
    }

    this.recorder.record({ ...this.player.sample, sentinelAction });
    this.tick++;

    if (input.wasJustPressed("r")) {
      this.startSecondPass();
    }
  }

  private startSecondPass(): void {
    this.recordedLength = this.recorder.length;
    this.rewindTarget = this.recorder.at(this.recordedLength - 1) ?? {
      ...START_POSITION,
      facing: 0,
      sentinelAction: "none",
    };
    this.phase = "second-pass";
    this.tick = 0;
    this.player.teleportTo(START_POSITION);

    this.proctor = new Proctor(PROCTOR_START_POSITION, PROCTOR_FACING);
    this.sentinelActive = true;
    this.sentinelReactivateAtTick = null;
    this.walkwayRepaired = false;
    this.effects = [];
  }

  private updateSecondPass(input: InputManager, dtSeconds: number): void {
    this.player.update(input, dtSeconds);
    this.tick++;

    this.effects = this.effects.filter((e) => this.tick - e.startTick < EFFECT_DURATION_TICKS);
    this.proctor.update(dtSeconds, this.walkwayRepaired);

    if (!this.sentinelActive && this.sentinelReactivateAtTick !== null && this.tick >= this.sentinelReactivateAtTick) {
      this.sentinelActive = true;
      this.sentinelReactivateAtTick = null;
    }

    // The ghost hasn't "arrived" yet — the player gets a head start to move
    // away from the shared spawn point before their past self shows up.
    const ghostTick = this.tick - GHOST_APPEAR_DELAY_TICKS;

    if (ghostTick >= 0 && ghostTick < this.recordedLength) {
      const ghostSample = this.ghost.sampleAt(ghostTick);
      if (ghostSample) {
        if (ghostTick > GHOST_ACTIVE_GRACE_TICKS) {
          if (distance(this.player.position, ghostSample) < COLLISION_DISTANCE) {
            this.triggerParadox("Paradox: you collided with your own echo.");
            return;
          }
          if (isPointInCone(ghostSample, ghostSample.facing, this.player.position, VISION_HALF_ANGLE, VISION_RANGE)) {
            this.triggerParadox("Paradox: your echo saw you.");
            return;
          }
        }

        if (ghostSample.sentinelAction !== "none") {
          this.effects.push({
            position: SENTINEL_POSITION,
            color: ghostSample.sentinelAction === "disrupt" ? DISRUPT_COLOR : MUFFLE_COLOR,
            startTick: this.tick,
          });
          this.sentinelActive = false;
          if (ghostSample.sentinelAction === "disrupt") {
            if (distance(SENTINEL_POSITION, this.proctor.position) <= LOUD_ALERT_RADIUS) {
              this.triggerParadox("Paradox: the Proctor heard the disruption.");
              return;
            }
          } else {
            this.sentinelReactivateAtTick = this.tick + MUFFLE_DURATION_TICKS;
          }
        }
      }
    }

    if (
      !this.walkwayRepaired &&
      input.wasJustPressed(INTERACT_KEY) &&
      isPointInCone(this.player.position, this.player.facing, EVENT_POINT_POSITION, VISION_HALF_ANGLE, VISION_RANGE)
    ) {
      if (
        this.sentinelActive &&
        isPointInCone(SENTINEL_POSITION, SENTINEL_FACING, this.player.position, VISION_HALF_ANGLE, VISION_RANGE)
      ) {
        this.triggerParadox("Paradox: the Sentinel spotted you.");
        return;
      }
      if (
        isPointInCone(this.proctor.position, this.proctor.facing, EVENT_POINT_POSITION, VISION_HALF_ANGLE, VISION_RANGE)
      ) {
        this.triggerParadox("Paradox: the Proctor saw the walkway repair itself.");
        return;
      }
      this.walkwayRepaired = true;
      this.effects.push({ position: EVENT_POINT_POSITION, color: REPAIR_COLOR, startTick: this.tick });
    }

    // The ghost has reached the return spot and vanished back into the
    // timeline. The player now has a real window to physically get there
    // themselves and close the loop.
    if (ghostTick >= this.recordedLength) {
      if (this.walkwayRepaired && distance(this.player.position, this.rewindTarget) <= RETURN_TOLERANCE) {
        this.phase = "success";
        this.message = "Trial cleared. No one will ever know how.";
        return;
      }
      const closingTick = ghostTick - this.recordedLength;
      if (closingTick >= RETURN_WINDOW_TICKS) {
        this.triggerParadox(
          this.walkwayRepaired
            ? "Paradox: you failed to return to the point where you rewound, in time."
            : "Paradox: the walkway was never repaired — the Proctor's rounds reached the Sentinel.",
        );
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

    this.sentinel.draw(ctx, this.sentinelActive);

    // During first pass the walkway looks collapsed until the scripted
    // reveal, when it flips to looking repaired -- as if the timeline
    // expects it to be fixed by the time the Proctor gets there, even
    // though the player never touched it (that's second pass's job).
    const walkwayLooksBroken = this.phase === "first-pass" ? !this.firstPassWalkwayRevealed : !this.walkwayRepaired;
    ctx.fillStyle = walkwayLooksBroken ? "rgba(141, 110, 99, 0.35)" : "rgba(102, 187, 106, 0.35)";
    ctx.strokeStyle = walkwayLooksBroken ? "#8d6e63" : "#66bb6a";
    ctx.fillRect(
      EVENT_POINT_POSITION.x - PLAYER_SIZE / 2 - 4,
      EVENT_POINT_POSITION.y - PLAYER_SIZE / 2 - 4,
      PLAYER_SIZE + 8,
      PLAYER_SIZE + 8,
    );
    ctx.strokeRect(
      EVENT_POINT_POSITION.x - PLAYER_SIZE / 2 - 4,
      EVENT_POINT_POSITION.y - PLAYER_SIZE / 2 - 4,
      PLAYER_SIZE + 8,
      PLAYER_SIZE + 8,
    );
    drawLabel(ctx, EVENT_POINT_POSITION, walkwayLooksBroken ? "Walkway (collapsed)" : "Walkway (repaired)");

    this.proctor.draw(ctx);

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

    for (const effect of this.effects) {
      const progress = (this.tick - effect.startTick) / EFFECT_DURATION_TICKS;
      drawPulse(ctx, effect.position, progress, effect.color);
    }
  }
}
