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
