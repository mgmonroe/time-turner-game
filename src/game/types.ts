export interface Vec2 {
  x: number;
  y: number;
}

export type Phase = "first-pass" | "second-pass" | "success" | "paradox";

export function distance(a: Vec2, b: Vec2): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
