import {
  BRIDGE_REVEAL_LEAD_RANGE,
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  COLLISION_DISTANCE,
  CONCEAL_COLOR,
  CONCEAL_DURATION_TICKS,
  CONCEAL_KEY,
  CONCEAL_RANGE,
  EFFECT_DURATION_TICKS,
  EVENT_POINT_POSITION,
  GHOST_ACTIVE_GRACE_TICKS,
  GHOST_APPEAR_DELAY_TICKS,
  INTERACT_KEY,
  INTERACT_RANGE,
  MUGGLE_FACING,
  MUGGLE_START_POSITION,
  PLAYER_SIZE,
  REPAIR_COLOR,
  RETURN_TOLERANCE,
  RETURN_WINDOW_TICKS,
  START_POSITION,
  TROLL_FACING,
  TROLL_POSITION,
  VISION_HALF_ANGLE,
  VISION_RANGE,
  WALLS,
} from "./constants";
import { drawLabel, drawPulse, drawTargetHighlight } from "./Draw";
import { Ghost } from "./Ghost";
import type { InputManager } from "./InputManager";
import { Muggle } from "./Muggle";
import { Player } from "./Player";
import { Recorder } from "./Recorder";
import { Troll } from "./Troll";
import { distance, type Phase, type Sample, type TrollAction, type Vec2 } from "./types";
import { drawCone, isPointInCone } from "./Vision";

interface Effect {
  position: Vec2;
  color: string;
  startTick: number;
}

/**
 * Orchestrates "The Collapsed Bridge": First Pass -> Rewind -> Second Pass ->
 * Resolution, enforcing the three foundational rules plus this case's own
 * objective. First pass is genuinely solvable (neutralize the troll); second
 * pass is the real puzzle (repair the bridge unseen by the ghost, the troll,
 * and the Muggle, then return in time).
 */
export class Case {
  phase: Phase = "first-pass";
  tick = 0;
  message = "";

  readonly player: Player;
  private readonly recorder = new Recorder();
  private readonly ghost: Ghost;
  private readonly troll = new Troll(TROLL_POSITION, TROLL_FACING);
  private muggle = new Muggle(MUGGLE_START_POSITION, MUGGLE_FACING);
  private recordedLength = 0;
  // The position the first pass was at when R was pressed — the second
  // pass must return here, not to the scene's original start.
  private rewindTarget: Sample = { ...START_POSITION, facing: 0, trollAction: "none" };

  // trollActive is the single source of truth for whether the troll is
  // currently visible/dangerous -- while concealed (false), it's hidden from
  // the Muggle's cone *and* can't spot the player itself. It reactivates on
  // its own after CONCEAL_DURATION_TICKS, in both passes, which is what
  // creates the timing pressure: cast it too early relative to the Muggle's
  // approach and it wears off before the Muggle has passed.
  private trollActive = true;
  private trollReactivateAtTick: number | null = null;
  private bridgeRepaired = false;
  private effects: Effect[] = [];

  // First-pass-only bookkeeping: whether the bridge has flipped from looking
  // collapsed to looking repaired yet (a scripted cue, not something the
  // player can act on during first pass -- Reparo stays second-pass-only).
  private firstPassBridgeRevealed = false;

  // A cooldown, not a one-shot: recasting the Concealment Charm is fine --
  // that's normal spellcasting -- but the next cast isn't allowed until
  // 2x CONCEAL_DURATION_TICKS after the last one. A 1x cooldown (same length
  // as the charm itself) turned out to allow zero-gap chaining: recast on
  // the exact tick the old one expires and the troll is never actually
  // exposed, which is the same "hold it concealed forever" problem in
  // disguise. 2x guarantees a real exposure window -- a full charm-duration
  // of dead time -- between when one casting wears off and the next is even
  // allowed, so recasting to correct a mistimed first attempt is fine, but
  // chaining casts to blanket the whole first pass isn't.
  private firstPassNextCastAllowedTick = 0;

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
    this.muggle.update(dtSeconds, this.firstPassBridgeRevealed);

    if (!this.trollActive && this.trollReactivateAtTick !== null && this.tick >= this.trollReactivateAtTick) {
      this.trollActive = true;
      this.trollReactivateAtTick = null;
    }

    let trollAction: TrollAction = "none";
    if (
      this.tick >= this.firstPassNextCastAllowedTick &&
      distance(this.player.position, TROLL_POSITION) <= CONCEAL_RANGE &&
      input.wasJustPressed(CONCEAL_KEY)
    ) {
      trollAction = "conceal";
    }
    if (trollAction !== "none") {
      this.firstPassNextCastAllowedTick = this.tick + CONCEAL_DURATION_TICKS * 2;
      this.trollActive = false;
      this.trollReactivateAtTick = this.tick + CONCEAL_DURATION_TICKS;
      this.effects.push({ position: TROLL_POSITION, color: CONCEAL_COLOR, startTick: this.tick });
    }

    // The race: the Muggle must not see the troll while it's unconcealed --
    // cast too early and the charm wears off before the Muggle has passed.
    if (
      this.trollActive &&
      isPointInCone(this.muggle.position, this.muggle.facing, TROLL_POSITION, VISION_HALF_ANGLE, VISION_RANGE)
    ) {
      this.triggerParadox("Paradox: the Muggle saw the troll.");
      return;
    }

    // A scripted reveal, not a consequence of anything the player did here --
    // the bridge visibly flips to looking repaired just before the Muggle
    // would be able to see it, so the player learns the timing they'll
    // need to beat later (in second pass, for real).
    if (
      !this.firstPassBridgeRevealed &&
      isPointInCone(this.muggle.position, this.muggle.facing, EVENT_POINT_POSITION, VISION_HALF_ANGLE, BRIDGE_REVEAL_LEAD_RANGE)
    ) {
      this.firstPassBridgeRevealed = true;
    }

    this.recorder.record({ ...this.player.sample, trollAction });
    this.tick++;

    // Rewinding before the Muggle has cleared the bridge would let the
    // player record the bare minimum (walk up, cast, rewind) and skip almost
    // all of the ghost's presence in second pass -- see game_design_brief.md
    // notes on this. Requiring the whole encounter to play out first means
    // the recording (and therefore the ghost's replay) always covers the
    // full danger window, not just the cast.
    const muggleHasCrossedBridge = this.muggle.position.x < EVENT_POINT_POSITION.x;
    this.message = muggleHasCrossedBridge ? "" : "The Time-Turner won't engage yet — let the Muggle cross the bridge first.";

    if (input.wasJustPressed("r") && muggleHasCrossedBridge) {
      this.startSecondPass();
    }
  }

  private startSecondPass(): void {
    this.recordedLength = this.recorder.length;
    this.rewindTarget = this.recorder.at(this.recordedLength - 1) ?? {
      ...START_POSITION,
      facing: 0,
      trollAction: "none",
    };
    this.phase = "second-pass";
    this.tick = 0;
    // A Time-Turner moves you through time, not space -- the live player
    // stays exactly where they were standing when they rewound, while the
    // ghost is the one starting over from the scene's actual beginning.
    this.player.teleportTo(this.rewindTarget);

    this.muggle = new Muggle(MUGGLE_START_POSITION, MUGGLE_FACING);
    this.trollActive = true;
    this.trollReactivateAtTick = null;
    this.bridgeRepaired = false;
    this.effects = [];
  }

  private updateSecondPass(input: InputManager, dtSeconds: number): void {
    this.player.update(input, dtSeconds);
    this.tick++;

    this.effects = this.effects.filter((e) => this.tick - e.startTick < EFFECT_DURATION_TICKS);

    // The ghost hasn't "arrived" yet — the player gets a head start to move
    // away from the shared spawn point before their past self shows up. The
    // Muggle is replaying the same original timeline the ghost is, so it
    // stays put through that same head start rather than getting a free
    // jump on the ghost -- otherwise its arrival relative to the ghost's
    // (delayed) troll-concealment cast would drift from how first pass
    // played out, breaking the timing the player just solved for there.
    const ghostTick = this.tick - GHOST_APPEAR_DELAY_TICKS;
    if (ghostTick >= 0) {
      this.muggle.update(dtSeconds, this.bridgeRepaired);
    }

    if (!this.trollActive && this.trollReactivateAtTick !== null && this.tick >= this.trollReactivateAtTick) {
      this.trollActive = true;
      this.trollReactivateAtTick = null;
    }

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

        if (ghostSample.trollAction !== "none") {
          this.effects.push({ position: TROLL_POSITION, color: CONCEAL_COLOR, startTick: this.tick });
          this.trollActive = false;
          this.trollReactivateAtTick = this.tick + CONCEAL_DURATION_TICKS;
        }
      }
    }

    // Same race as first pass, replayed for real: the Muggle moves
    // independently of the ghost's timing, so this has to be checked every
    // tick, not just while the ghost block above is active.
    if (
      this.trollActive &&
      isPointInCone(this.muggle.position, this.muggle.facing, TROLL_POSITION, VISION_HALF_ANGLE, VISION_RANGE)
    ) {
      this.triggerParadox("Paradox: the Muggle saw the troll.");
      return;
    }

    // The troll is a hazard to the live player too, continuously -- not just
    // at the instant Reparo is attempted. Merely walking through its active
    // cone while approaching the bridge should end the loop, the same way
    // the ghost's cone does.
    if (
      this.trollActive &&
      isPointInCone(TROLL_POSITION, TROLL_FACING, this.player.position, VISION_HALF_ANGLE, VISION_RANGE)
    ) {
      this.triggerParadox("Paradox: the troll saw you.");
      return;
    }

    if (
      !this.bridgeRepaired &&
      input.wasJustPressed(INTERACT_KEY) &&
      distance(this.player.position, EVENT_POINT_POSITION) <= INTERACT_RANGE
    ) {
      if (
        isPointInCone(this.muggle.position, this.muggle.facing, EVENT_POINT_POSITION, VISION_HALF_ANGLE, VISION_RANGE)
      ) {
        this.triggerParadox("Paradox: the Muggle saw the bridge repair itself.");
        return;
      }
      this.bridgeRepaired = true;
      this.effects.push({ position: EVENT_POINT_POSITION, color: REPAIR_COLOR, startTick: this.tick });
    }

    // The ghost has reached the return spot and vanished back into the
    // timeline. The player now has a real window to physically get there
    // themselves and close the loop.
    if (ghostTick >= this.recordedLength) {
      if (this.bridgeRepaired && distance(this.player.position, this.rewindTarget) <= RETURN_TOLERANCE) {
        this.phase = "success";
        this.message = "Loop closed. Officially, nothing ever happened.";
        return;
      }
      const closingTick = ghostTick - this.recordedLength;
      if (closingTick >= RETURN_WINDOW_TICKS) {
        this.triggerParadox(
          this.bridgeRepaired
            ? "Paradox: you failed to return to the point where you rewound, in time."
            : "Paradox: the bridge was never repaired — the Muggle wandered toward the troll.",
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

    ctx.fillStyle = "#3e3a35";
    for (const wall of WALLS) {
      ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
    }

    ctx.strokeStyle = "#555";
    ctx.strokeRect(
      START_POSITION.x - PLAYER_SIZE / 2 - 4,
      START_POSITION.y - PLAYER_SIZE / 2 - 4,
      PLAYER_SIZE + 8,
      PLAYER_SIZE + 8,
    );

    this.troll.draw(ctx, this.trollActive);

    // Highlight the troll itself, not a boundary drawn around the player --
    // the same "this is your target" glow used in most action-adventure
    // games, so it's obvious *what* becomes actionable, not just *that*
    // something did.
    const canCastConceal =
      this.phase === "first-pass" && this.trollActive && distance(this.player.position, TROLL_POSITION) <= CONCEAL_RANGE;
    if (canCastConceal) {
      drawTargetHighlight(ctx, TROLL_POSITION, PLAYER_SIZE + 8);
    }

    // During first pass the bridge looks collapsed until the scripted
    // reveal, when it flips to looking repaired -- as if the timeline
    // expects it to be fixed by the time the Muggle gets there, even
    // though the player never touched it (that's second pass's job).
    const bridgeLooksBroken = this.phase === "first-pass" ? !this.firstPassBridgeRevealed : !this.bridgeRepaired;
    ctx.fillStyle = bridgeLooksBroken ? "rgba(141, 110, 99, 0.35)" : "rgba(102, 187, 106, 0.35)";
    ctx.strokeStyle = bridgeLooksBroken ? "#8d6e63" : "#66bb6a";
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
    drawLabel(ctx, EVENT_POINT_POSITION, bridgeLooksBroken ? "Bridge (collapsed)" : "Bridge (repaired)");

    const canRepairBridge =
      this.phase === "second-pass" && !this.bridgeRepaired && distance(this.player.position, EVENT_POINT_POSITION) <= INTERACT_RANGE;
    if (canRepairBridge) {
      drawTargetHighlight(ctx, EVENT_POINT_POSITION, PLAYER_SIZE + 8);
    }

    this.muggle.draw(ctx);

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

    // A small HUD line reading "Paradox" is easy to miss mid-play -- this
    // makes a run ending impossible to mistake for input just not working.
    if (this.phase === "paradox" || this.phase === "success") {
      ctx.fillStyle = "rgba(10, 10, 14, 0.72)";
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      ctx.textAlign = "center";
      ctx.fillStyle = this.phase === "paradox" ? "#ef5350" : "#66bb6a";
      ctx.font = "bold 40px system-ui, sans-serif";
      ctx.fillText(this.phase === "paradox" ? "PARADOX" : "LOOP CLOSED", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 20);

      ctx.fillStyle = "#e0e0e0";
      ctx.font = "18px system-ui, sans-serif";
      ctx.fillText(this.message, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20);
      ctx.fillText("Press Enter to try again", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 50);
      ctx.textAlign = "left";
    }
  }
}
