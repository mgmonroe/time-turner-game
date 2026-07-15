export const TICK_RATE = 60;
export const TICK_MS = 1000 / TICK_RATE;

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 500;

export const PLAYER_SIZE = 20;
export const PLAYER_SPEED = 220; // px/sec

export const START_POSITION = { x: 40, y: CANVAS_HEIGHT / 2 };

// Rule 3: how close counts as "back at the return point". Collision checks
// against the ghost stop entirely once it vanishes (see RETURN_WINDOW_TICKS
// below), so this can stay tight and match the visually drawn return square
// instead of needing a cushion against the ghost's collision radius.
export const RETURN_TOLERANCE = 20;

// Rule 2: how close counts as "touching your own echo".
export const COLLISION_DISTANCE = PLAYER_SIZE * 0.8;

// Grace period after the ghost appears so momentary overlap (physical or
// visual) at its spawn point doesn't instantly end the loop.
export const GHOST_ACTIVE_GRACE_TICKS = 20;

// Vision cone: how each avatar's echo can spot the other. Being inside the
// ghost's cone during its replay ends the loop in paradox, same as touching it.
export const VISION_HALF_ANGLE = (35 * Math.PI) / 180;
export const VISION_RANGE = 140;

// How long, after a rewind, before the ghost appears and begins its replay.
// Gives the player a window to move away from the shared spawn point first.
export const GHOST_APPEAR_DELAY_TICKS = TICK_RATE;

// How long, after the ghost reaches the return spot and vanishes back into
// the timeline, the player has to physically get there themselves and close
// the loop.
export const RETURN_WINDOW_TICKS = TICK_RATE * 3;

// --- Case One: "The Collapsed Bridge" ---

// The bridge sits on the main lane straight out from the start point.
export const EVENT_POINT_POSITION = { x: 300, y: 250 };
export const INTERACT_KEY = "e";

// The troll is close enough to the bridge that its cone actually covers it
// while active -- that's the whole reason the bridge is dangerous to fix.
// Also close enough to the Muggle's lane (y=250) that the Muggle's own cone
// can reach it as it passes -- with VISION_RANGE=140 and a 35 deg half
// angle, a target directly perpendicular to the Muggle's path is only ever
// detectable if it's within about 80px of the lane (140*sin(35 deg)); much
// more than that and no position along the lane brings it into the cone at
// a close enough distance. 60px keeps a real, non-degenerate detection
// window as the Muggle walks past.
export const TROLL_POSITION = { x: 380, y: 310 };
export const TROLL_FACING = Math.atan2(
  EVENT_POINT_POSITION.y - TROLL_POSITION.y,
  EVENT_POINT_POSITION.x - TROLL_POSITION.x,
);

// The Concealment Charm is the only spell available in this scenario --
// no offensive "attack" option, in keeping with the Charms/Transfiguration/
// Potions tone (no combat magic). It's quiet, but wears off -- the troll
// reactivates as a live hazard once this many ticks have passed since it was
// cast, both as a hazard to the player (second pass) and as cover from the
// Muggle's cone (both passes) -- casting it too early relative to the
// Muggle's approach lets it expire before the Muggle has passed. 2 seconds
// widens that timing window from the original 1-second cut; re-verify
// solvability (and that there's still real pressure, not just slack) if
// this changes again.
export const CONCEAL_DURATION_TICKS = TICK_RATE * 2;

export const CONCEAL_KEY = "1";

// The Muggle walks the same lane as the bridge, entering from off-screen on
// the opposite side from where the player starts (player starts at the left,
// so the Muggle enters from the right and walks left), so its cone is a
// real threat to whoever is fixing the bridge.
export const MUGGLE_START_POSITION = { x: CANVAS_WIDTH + 40, y: EVENT_POINT_POSITION.y };
export const MUGGLE_SPEED = PLAYER_SPEED * 0.25; // px/sec -- a quarter of the player's speed
export const MUGGLE_FACING = Math.PI; // facing along its direction of travel, -x

// How much extra range, beyond the Muggle's real vision cone, counts as
// "about to see" the bridge for the first-pass collapse reveal below --
// a lead-in so the reveal reads as "just before", not "exactly when".
export const BRIDGE_REVEAL_LEAD_RANGE = VISION_RANGE + 40;

// How long a spell-cast pulse animation stays visible.
export const EFFECT_DURATION_TICKS = Math.round(TICK_RATE * 0.6);

export const CONCEAL_COLOR = "#42a5f5";
export const REPAIR_COLOR = "#66bb6a";

// How dim the troll's body is once neutralized -- a strong, unmissable
// "it's gone transparent" signal that the spell actually landed.
export const TROLL_NEUTRALIZED_ALPHA = 0.2;
