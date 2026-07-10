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

// Rule 3: how close counts as "back at the return point". Kept comfortably
// larger than COLLISION_DISTANCE — the return point is the ghost's exact
// final position, so a tight tolerance would force razor-precise timing to
// avoid a "collision" with the very echo you're supposed to reunite with.
export const RETURN_TOLERANCE = 40;

// Rule 2: how close counts as "touching your own echo".
export const COLLISION_DISTANCE = PLAYER_SIZE * 0.8;

// Grace period after the ghost appears so momentary overlap at its spawn
// point doesn't instantly end the loop.
export const COLLISION_GRACE_TICKS = 20;

// How long, after a rewind, before the ghost appears and begins its replay.
// Gives the player a window to move away from the shared spawn point first.
export const GHOST_APPEAR_DELAY_TICKS = TICK_RATE;

// How long, after the ghost reaches the return spot and vanishes back into
// the timeline, the player has to physically get there themselves and close
// the loop.
export const RETURN_WINDOW_TICKS = TICK_RATE * 3;
