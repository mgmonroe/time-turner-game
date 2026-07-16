import type { Vec2 } from "./types";

export function drawLabel(ctx: CanvasRenderingContext2D, pos: Vec2, text: string): void {
  ctx.font = "12px ui-monospace, Consolas, monospace";
  ctx.textAlign = "center";
  ctx.fillStyle = "#f0f0f0";
  ctx.shadowColor = "#000";
  ctx.shadowBlur = 3;
  ctx.fillText(text, pos.x, pos.y - 18);
  ctx.shadowBlur = 0;
}

/** A soft glow around a target, indicating an interaction is available. */
export function drawTargetHighlight(ctx: CanvasRenderingContext2D, pos: Vec2, size: number): void {
  ctx.strokeStyle = "rgba(255, 245, 157, 0.65)";
  ctx.lineWidth = 2;
  ctx.shadowColor = "rgba(255, 245, 157, 0.5)";
  ctx.shadowBlur = 8;
  ctx.strokeRect(pos.x - size / 2, pos.y - size / 2, size, size);
  ctx.shadowBlur = 0;
  ctx.lineWidth = 1;
}

/** An expanding, fading ring -- a one-off flash marking a spell being cast. */
export function drawPulse(ctx: CanvasRenderingContext2D, pos: Vec2, progress: number, color: string): void {
  const radius = 8 + progress * 40;
  ctx.beginPath();
  ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
  ctx.strokeStyle = color;
  ctx.globalAlpha = 1 - progress;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
}
