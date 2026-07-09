export const TICK_RATE = 60;
export const TICK_MS = 1000 / TICK_RATE;

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 500;

export const PLAYER_SIZE = 20;
export const PLAYER_SPEED = 220; // px/sec

// Rule 1: limited rewind budget — max ticks the first pass may run before
// an automatic rewind is forced.
export const MAX_LOOP_TICKS = TICK_RATE * 12;

export const START_POSITION = { x: 40, y: CANVAS_HEIGHT / 2 };

// Rule 3: how close counts as "back at the starting point".
export const RETURN_TOLERANCE = 18;

// Rule 2: how close counts as "touching your own echo".
export const COLLISION_DISTANCE = PLAYER_SIZE * 0.8;

// Grace period after a rewind so the player and ghost overlapping at the
// shared spawn point doesn't instantly end the loop.
export const COLLISION_GRACE_TICKS = 20;
