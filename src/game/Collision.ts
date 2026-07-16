import type { Rect, Vec2 } from "./types";

function squareAt(pos: Vec2, size: number): Rect {
  return { x: pos.x - size / 2, y: pos.y - size / 2, width: size, height: size };
}

function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/**
 * Moves a square against a set of solid walls, one axis at a time, so
 * sliding along a wall works instead of movement stopping dead the moment
 * either axis alone would clip through it.
 */
export function moveAgainstWalls(pos: Vec2, size: number, dx: number, dy: number, walls: readonly Rect[]): Vec2 {
  let x = pos.x;
  let y = pos.y;

  if (!walls.some((wall) => overlaps(squareAt({ x: x + dx, y }, size), wall))) {
    x += dx;
  }
  if (!walls.some((wall) => overlaps(squareAt({ x, y: y + dy }, size), wall))) {
    y += dy;
  }

  return { x, y };
}
