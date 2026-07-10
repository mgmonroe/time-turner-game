import type { Vec2 } from "./types";

function normalizeAngle(angle: number): number {
  let a = angle % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function isPointInCone(
  viewerPos: Vec2,
  viewerFacing: number,
  target: Vec2,
  halfAngle: number,
  range: number,
): boolean {
  const dx = target.x - viewerPos.x;
  const dy = target.y - viewerPos.y;
  const dist = Math.hypot(dx, dy);
  if (dist > range) return false;
  if (dist === 0) return true;

  const angleToTarget = Math.atan2(dy, dx);
  const diff = normalizeAngle(angleToTarget - viewerFacing);
  return Math.abs(diff) <= halfAngle;
}

export function drawCone(
  ctx: CanvasRenderingContext2D,
  pos: Vec2,
  facing: number,
  halfAngle: number,
  range: number,
  fillStyle: string,
): void {
  ctx.beginPath();
  ctx.moveTo(pos.x, pos.y);
  ctx.arc(pos.x, pos.y, range, facing - halfAngle, facing + halfAngle);
  ctx.closePath();
  ctx.fillStyle = fillStyle;
  ctx.fill();
}
