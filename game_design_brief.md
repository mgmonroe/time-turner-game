# Game Design Brief: Hermione's Time Turner

## Premise

The player is a newly recruited **Unspeakable** — a secret agent of the Department of
Mysteries at the Ministry of Magic, tasked with a mission the wizarding public never
learns exists: silently preserving the **International Statute of Secrecy** whenever
it comes close to breaking.

Throughout magical history, countless near-exposures of the wizarding world to Muggles
have been quietly averted — a creature glimpsed, a spell seen, a impossible event
witnessed. The public record shows none of it, because none of it technically
happened. This game imagines the hidden agents and methods behind that fact: what if
those near-misses were fixed not by memory charms alone, but by a small team of
Unspeakables using **Time-Turners** to intervene before the moment was ever fully
"written" into history?

The story is intentionally adjacent to, not part of, the main Harry Potter narrative —
it never touches the central trio's story directly. It expands on a real but
barely-explored detail of the lore: the Department of Mysteries' study of time, the
existence of illegal Time-Turners capable of reaching further back than the
Ministry-standard five hours (per *Cursed Child*), and the historical catastrophe of
the Eloise Mintumble incident (1899), which the books mention only as a footnote
justifying why long-range time travel was banned.

## Tone & Narrative Delivery

- Small, self-contained "cases" rather than a sprawling epic — closer in spirit to
  *Rogue One*: a minor, unsung detail of a larger world, treated with real weight.
- Story delivered primarily through **environment and consequence**, not exposition —
  the player should learn the rules of the world by attempting and failing, then
  succeeding, not through tutorial text.
- A recurring in-fiction idea: officially, nothing ever happened. Every successful
  mission erases its own evidence, including the record of it having gone wrong first.

## Core Gameplay Loop

Each mission (a "case") follows the same structure:

1. **Alarm:** a ward/detection system (the in-world equivalent of the Ministry's
   Improper Use of Magic Office) flags a Statute breach currently unfolding — not
   already witnessed, but actively at risk of being witnessed.
2. **First Pass (live):** the player attempts to resolve the situation in real time.
   The scene is deliberately designed to be unsolvable, or only partially solvable,
   in a single uninterrupted attempt — something about the geography, timing, or
   task requires a second pass to fully succeed.
3. **Recording:** every player position is logged tick by tick during the first pass.
   This becomes a fixed, unchangeable record once the pass ends.
4. **Rewind:** the player activates a Time-Turner, returning to the start of the
   scene. Their first-pass recording now plays back as a **ghost** — an exact,
   unchanging replay of what they physically did, moving in lockstep with the
   original timeline.
5. **Second Pass (the real puzzle):** the player is now effectively assisting their
   own past self from outside its awareness. They must take actions the first pass
   never took — timed around the ghost's fixed, unavoidable path — so that when the
   ghost's actions reach the original point of failure, the situation has quietly
   been resolved.
6. **Closing the Loop:** the player must return to their exact starting position
   before the loop's time budget expires, or the loop collapses (a paradox, and a
   failure state).
7. **Resolution:** if successful, this second pass becomes the only version of events
   that ever "happened" — no one, including the player's own future memory, retains
   knowledge of the failed first attempt. The Statute holds; nothing was ever seen.

## The Three Foundational Rules

These govern every mechanic and every new ability added to the game. Nothing may
violate them without a clear, deliberate exception:

1. **Limited rewind budget** — you can only turn back a set amount of time per case
   (with rare, special, riskier exceptions — see Extended Rewind below).
2. **No collision with your own echo** — touching your own ghost ends the loop in
   paradox.
3. **Must return to your exact starting point when the loop closes** — failing to do
   so also ends the loop in paradox, independent of whether the main objective was
   completed.

## Design Principle: "Presence, Not Objects"

Every obstacle in the game should require a **body physically present at a location**
to resolve — never an object that could plausibly be summoned, unlocked, or moved
remotely by a spell (e.g. Accio). This keeps puzzles logically airtight within the
magic system without requiring invented exceptions or justifications for why a
convenient spell "doesn't work here."

## The Toolkit

A set of special abilities, each unlocked through story progression (not all
available from the start), each solving one distinct kind of problem and paying for
itself in a different cost — deliberately designed so no tool is a strictly better
version of another.

| Tool | Solves | Cost / Tradeoff |
|---|---|---|
| **Extended Rewind (illegal Time-Turner, 2x/3x budget)** | More time and distance to act within a case | A longer, harder-to-avoid ghost path; a tighter margin for returning home in time |
| **Invisibility Cloak** | Safe *positioning* near the ghost or an NPC | Cannot act/interact while active — must reveal yourself to do anything |
| **Polyjuice Potion** | Safe *acting* in plain sight while disguised | Runs on its own separate timer; blocks actions that require your true identity; requires having already obtained the disguise |
| **Apparition** | Crossing an otherwise-impossible distance or timing gap | Breaks concealment instantly (audible); only works to a location you have physically visited earlier in the same case |
| **Pensieve** | Safely reviewing your own first-pass memory in advance, to scout the ghost's path | Costs real time from your loop budget to use |
| **Marauder's Map** | Tracking multiple independently-moving NPCs/hazards at once | Cannot detect cloaked or disguised (polyjuiced) entities |
| **Animagus Form** | Bypassing physical obstacles no human form can (gaps, silent movement, reading as non-threatening to creatures) | No speech or hand-use in animal form; a single fixed form only; still detectable if behavior gives it away |
| **Protean Charm** | Sending a signal to your own past self, retroactively altering what the ghost does at a specific linked moment | A limited number of linked tokens; a real in-fiction cost to create each link |
| **Fidelius Charm** | Using knowledge your ghost could not have had (something learned only after the first pass, often via story progression) | Purely gated by narrative progress — unavailable until the story grants the relevant secret |

### Environmental / Non-Player Elements
- **Probity-Probe-style detectors:** specific zones or NPCs can neutralize Cloak or
  Polyjuice, preventing any single tool from trivializing every case and encouraging
  tool combination.
- **Localized time-anomaly rooms:** independent of the player's personal rewind,
  certain environments may have their own visible time effects (objects aging or
  reversing, self-cycling mechanisms) as pure atmosphere/puzzle texture.

## Structure: Hub and Spoke

- **Hub:** a single, recurring, evolving location (a tavern/inn-style space) that the
  player returns to between cases. No NPC system planned for the initial build —
  the hub currently exists primarily as a framing/transition space between cases,
  with room to add narrative dressing later.
- **Spokes:** individual, self-contained case levels, each built around one clear
  puzzle premise, generally requiring zero, one, or a deliberate combination of the
  tools above.

## Additional Notes for Implementation
- Cases should be independently playable/testable — no case should depend on shared
  state with another beyond narrative sequencing.
- Ghost replay should be driven by a recorded position log (sampled at a fixed tick
  rate) from the player's first pass, replayed in lockstep once a case's second pass
  begins.
- Fail states should be clearly attributable to one of the three foundational rules
  whenever possible, especially early in the game, so players learn the system
  through consequence rather than instruction.
