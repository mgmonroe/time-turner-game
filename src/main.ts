import { Case } from "./game/Case";
import { TICK_RATE, TICK_MS } from "./game/constants";
import { InputManager } from "./game/InputManager";
import "./style.css";

const canvas = document.querySelector<HTMLCanvasElement>("#game-canvas")!;
const ctx = canvas.getContext("2d")!;
const phaseEl = document.querySelector<HTMLSpanElement>("#phase")!;
const timerEl = document.querySelector<HTMLSpanElement>("#timer")!;
const messageEl = document.querySelector<HTMLSpanElement>("#message")!;

const input = new InputManager();
let activeCase = new Case();

const PHASE_LABELS: Record<string, string> = {
  "first-pass": "First Pass",
  "second-pass": "Second Pass (assist your ghost)",
  success: "Loop Closed",
  paradox: "Paradox",
};

function updateHud(): void {
  phaseEl.textContent = PHASE_LABELS[activeCase.phase];
  const secondsLeft = Math.max(0, activeCase.loopTicksRemaining / TICK_RATE);
  timerEl.textContent =
    activeCase.phase === "first-pass" || activeCase.phase === "second-pass"
      ? `${secondsLeft.toFixed(1)}s`
      : "";
  messageEl.textContent = activeCase.message;
}

let accumulatorMs = 0;
let lastTimestamp = performance.now();

function frame(timestamp: number): void {
  accumulatorMs += timestamp - lastTimestamp;
  lastTimestamp = timestamp;

  while (accumulatorMs >= TICK_MS) {
    if (activeCase.phase === "success" || activeCase.phase === "paradox") {
      if (input.wasJustPressed("enter")) {
        activeCase = new Case();
      }
    } else {
      activeCase.update(input, TICK_MS / 1000);
    }
    input.endTick();
    accumulatorMs -= TICK_MS;
  }

  activeCase.draw(ctx);
  updateHud();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
