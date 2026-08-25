# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — start the Vite dev server (http://localhost:5173)
- `npm run build` — typecheck (`tsc`) then production build (`vite build`)
- `npm run preview` — preview the production build
- `npx tsc --noEmit` — typecheck only; there is no separate lint script and no
  automated test suite in this repo, so this is the primary correctness check

## Commit messages

Do not add a `Co-Authored-By: Claude` trailer to commits in this repo — use a
plain, descriptive commit message only.

## Architecture

Vanilla TypeScript + HTML5 Canvas 2D — no game engine/framework, zero runtime
dependencies. `src/main.ts` runs a fixed-timestep loop (`TICK_RATE` = 60/s) via
`requestAnimationFrame` + an accumulator, decoupling simulation from display
refresh rate.

**Core mechanic — record/rewind/replay, orchestrated by `src/game/Case.ts`:**
- **First Pass**: the player moves freely (no time limit). Every tick's
  position, facing, and any special action is appended to a `Recorder` as a
  `Sample`.
- **Rewind** (press R): freezes the recording, teleports the player back to
  the start, switches to Second Pass.
- **Second Pass**: the frozen recording replays as a **Ghost** (`Ghost.ts`) —
  after a short appear delay, in exact lockstep with the original tick
  timing. The live player must avoid colliding with or being seen by the
  Ghost while accomplishing the case's real objective, then return to the
  exact spot where R was pressed within a time window before the loop
  times out (paradox).
- Both passes share one `Case.update()`/`draw()` cycle; `phase`
  (`first-pass`/`second-pass`/`success`/`paradox`) drives which branch runs.

**Vision cones are the detection primitive, proximity is the interaction
primitive — these are deliberately not the same thing** (`Vision.ts` /
`Collision.ts`). `isPointInCone(viewerPos, viewerFacing, target, halfAngle,
range)` is reused for the player's own cone, the Ghost's cone, and every
NPC's cone, and is reserved for hazard *detection* (can a hazard see you).
Every player-initiated spell or interaction (Reparo on the bridge, the
Concealment Charm on the troll, and any future Toolkit spell that acts on a
specific target) instead uses a short, plain distance check against the
target — no facing requirement, no cone. Reusing the shared vision cone for
the player's own reach was tried first and had to be walked back: it let the
bridge be repaired from a safe pocket outside the corridor's danger zone
entirely, since a generous 140px cone reaches much farther than the ~80px a
hazard's cone can actually cover off-axis. Proximity checks are also more
demanding, not less, since they force the player to be standing somewhere
genuinely at risk to act — this is the reason to keep using them for new
Toolkit spells, not just a cleanup preference. Each proximity zone is drawn
as a highlight ring around its target (see `Case.draw`) so the boundary is
visible instead of guessable — without it, being out of range reads as "the
key doesn't work" rather than "you're 15px too far", which is exactly what
happened before the rings were added. Hazard-vs-target checks (does a hazard
see the *thing* being acted on, not just the player's body) still use the
cone, to avoid off-axis exploits there.

**Entities**: `Player` (live controllable avatar), `Ghost` (wraps a
`Recorder`, replays it), `Troll` (stationary hazard with an active/
neutralized state), `Muggle` (moving hazard on a fixed path; halts if a
blocking obstacle, e.g. the case's collapsed bridge, is unresolved). All
tuning constants live in `constants.ts` — they were hand-tuned and
re-verified live rather than derived analytically; vision-cone geometry is
unforgiving, and small numeric changes have silently made a puzzle
unsolvable or trivial more than once.

**Case-specific logic lives directly in `Case.ts`**, not behind a generic
"level" abstraction. There is currently only one case ("The Collapsed
Bridge"). Per `game_design_brief.md`'s implementation notes, this project
deliberately avoids a shared level/objective abstraction until a second case
actually exists to justify one — don't introduce one preemptively.

## Verifying gameplay changes

There is no automated test suite. The established pattern for verifying any
change to `Case.ts` or entity logic:
1. `npx tsc --noEmit`.
2. Temporarily add a debug hook to `src/main.ts` — `window.__ttDebug` with
   `pause()`, `reset()`, `step(n)`, `getCase()` — that bypasses the real
   `requestAnimationFrame` loop for exact, deterministic tick-by-tick
   scripted testing via the browser preview tool.
3. Script the specific scenarios (the success path, and each paradox
   condition individually) by dispatching `KeyboardEvent`s and calling
   `dbg.step(n)`.
4. Remove the debug hook before committing — it must never ship.

Real-time keyboard-event simulation (no debug hook) is flaky — subject to
tab-backgrounding and `requestAnimationFrame` throttling — and has produced
false "bugs" before. Prefer the paused/stepped harness for anything
timing-sensitive.

## Design context

The narrative/premise brief (`game_design_brief.md`) is intentionally kept
out of this repo (gitignored) to keep the story private. Ask the project
owner for it if narrative context is needed for a task — the technical
rules below don't depend on it.

**Settled:**
- The three foundational rules — limited rewind budget, no collision with
  your own echo, must return to your exact starting point — and the
  "Presence, Not Objects" principle (every obstacle requires physical
  presence, never a remote spell). New mechanics shouldn't violate these
  without a clear, deliberate, called-out exception.
- First pass is genuinely solvable on its own — it resolves one sub-problem
  of the case. Second pass resolves the other sub-problem while dealing with
  the Ghost. (An earlier brief draft said first pass should be "deliberately
  impossible"; that was corrected — don't reintroduce it.)
- Vision-cone-based interaction and hazard-checks-the-target-not-the-player,
  as described above.
- Player-initiated spells/interactions use a short proximity check against
  the target, never the shared vision cone — see the Vision/Collision note
  above. Apply this to every new Toolkit spell, not just the two that exist
  now.

**Explicitly in progress / unresolved:**
- The narrative premise (why this specific job requires a Time-Turner
  rather than a partner or a memory charm) has gone through multiple
  revisions and is not fully settled — see the private design brief for
  its current state; don't assume any earlier premise mentioned in git
  history is still current.
- Only one case is implemented. The Hub-and-Spoke structure and most of the
  Toolkit (Invisibility Cloak, Polyjuice Potion, Apparition, Pensieve,
  Marauder's Map, Animagus Form, Protean Charm, Fidelius Charm) are designed
  in the brief but not built.
