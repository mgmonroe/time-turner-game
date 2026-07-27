import { test, expect } from "@playwright/test";

// Mirrors src/game/constants.ts: TICK_RATE = 60, GHOST_APPEAR_DELAY_TICKS =
// TICK_RATE, RETURN_WINDOW_TICKS = TICK_RATE * 3. If those change, update
// this wait so it still covers appear-delay + replay + return-window.
const TICK_RATE = 60;
const GHOST_APPEAR_DELAY_TICKS = TICK_RATE;
const RETURN_WINDOW_TICKS = TICK_RATE * 3;
const FIRST_PASS_MOVE_MS = 600;
const LOOP_WAIT_MS =
  FIRST_PASS_MOVE_MS + ((GHOST_APPEAR_DELAY_TICKS + RETURN_WINDOW_TICKS) / TICK_RATE) * 1000 + 3000;

test("plays through one full Time-Turner loop without console or page errors", async ({ page }) => {
  const consoleErrors = [];
  const pageErrors = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/");
  await expect(page.locator("#game-canvas")).toBeVisible();

  // First pass: move the player around a bit.
  await page.keyboard.down("ArrowRight");
  await page.waitForTimeout(FIRST_PASS_MOVE_MS / 2);
  await page.keyboard.up("ArrowRight");
  await page.keyboard.down("ArrowDown");
  await page.waitForTimeout(FIRST_PASS_MOVE_MS / 2);
  await page.keyboard.up("ArrowDown");

  // Rewind into the second pass.
  await page.keyboard.press("r");

  // Let the ghost appear, replay, and the return window close out -- one
  // full loop cycle, whether it ends in success or paradox.
  await page.waitForTimeout(LOOP_WAIT_MS);

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
