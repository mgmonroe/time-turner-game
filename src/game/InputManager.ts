export class InputManager {
  private keys = new Set<string>();
  private justPressed = new Set<string>();

  constructor() {
    window.addEventListener("keydown", (e) => {
      const key = e.key.toLowerCase();
      if (!this.keys.has(key)) this.justPressed.add(key);
      this.keys.add(key);
    });
    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.key.toLowerCase());
    });
  }

  isDown(key: string): boolean {
    return this.keys.has(key.toLowerCase());
  }

  wasJustPressed(key: string): boolean {
    return this.justPressed.has(key.toLowerCase());
  }

  /** Call once per tick after all systems have read this tick's input. */
  endTick(): void {
    this.justPressed.clear();
  }
}
