# Game Design Brief: Twin Signature

## Premise

The player is an apprentice curse-breaker at Gringotts, working the vaults senior
staff don't like to talk about.

High-security vaults are warded with **twin-signature detection**: the moment the ward
senses a second distinct magical signature inside its perimeter, it locks down. This
is why curse-breakers on these jobs always work alone — bringing a partner isn't
risky, it's an instant, guaranteed failure. But a **Time-Turner** duplicate of
yourself carries an *identical* signature, not a second one, so it slips past a ward
built to catch exactly one kind of intrusion and no other. That fact is the entire
reason this game's central mechanic exists: not "time travel is a cool power," but
"this is the one and only tool that lets a single person be in two places the ward
can't tell apart."

It isn't officially sanctioned. Time-Turners are restricted equipment, and using one
to beat a client vault's security is, depending who you ask, either resourceful or
actionable. Nobody writes it down. Every senior curse-breaker knows it happens; no
apprentice is told until they're trusted enough to be shown, quietly, by someone who
already does it. The historical precedent for why long-range time travel is
dangerous and heavily restricted in the first place — the 1899 Eloise Mintumble
incident — still applies here: it's the reason the *legal* version of this trick tops
out at five hours, and why anyone reaching further back is taking a real risk with
real consequences, not just breaking a rule.

## Tone & Narrative Delivery

- Cerebral heist/caper energy, not survival-horror or swashbuckling peril — the model
  is *Ocean's Eleven*, not Indiana Jones. Danger is "the job falls apart and everyone
  knows you were sloppy," not "you get eaten."
- Small, self-contained "jobs" rather than a sprawling epic. Story delivered through
  environment and consequence, not exposition — the player learns a vault's rules by
  attempting and failing, then succeeding, never through tutorial text.
- A recurring in-fiction idea: a clean job leaves no trace — not of the vault being
  breached, and not of the failed attempt that had to happen first to make the
  successful one possible.

## Core Gameplay Loop

Each vault (a "job") follows the same structure:

1. **Briefing:** the apprentice is assigned a vault and whatever is known about its
   ward layout and active defenses going in.
2. **First Pass (live):** the player attempts the vault in real time, and this attempt
   is genuinely solvable — it resolves one real component of the vault's defenses
   (for instance, neutralizing a guardian construct). The catch is budget, not
   difficulty: fully resolving that component consumes the entire window before the
   ward's own patrol completes its circuit, leaving no time left to also handle the
   vault's other active defense before it's noticed. One body cannot do both jobs in
   one pass — which is exactly the problem a twin signature is built to solve.
3. **Recording:** every position (and every action taken, and exactly when) is logged
   tick by tick during the first pass. Once the pass ends this becomes a fixed record.
4. **Rewind:** the apprentice activates the Time-Turner, returning to the vault's
   entry point. The first-pass recording now plays back as a **ghost** — an exact,
   unchanging replay of what was physically done, moving in lockstep with the
   original timeline.
5. **Second Pass (the real puzzle):** the player is now free to act while their own
   ghost handles the first component on autopilot. The job is to resolve the vault's
   *other* defense — unseen by the ghost (an identical signature is only
   undetectable to the ward, not to a second set of eyes), unseen by whatever is still
   patrolling, and timed around both — so that by the time the ghost's actions
   complete, the vault has been fully, quietly beaten.
6. **Closing the Loop:** the player must return to the exact point where the
   Time-Turner was first used before the loop's time budget expires, or it collapses
   — a paradox, and a failure state.
7. **Resolution:** if successful, this second pass becomes the only version of events
   that ever happened. No record exists of the first attempt, including in the
   apprentice's own memory of it. The vault yields, and no one will ever know how.

## The Three Foundational Rules

These govern every mechanic and every new ability added to the game. Nothing may
violate them without a clear, deliberate exception:

1. **Limited rewind budget** — you can only turn back a set amount of time per job
   (with rare, riskier exceptions — see Extended Rewind below).
2. **No collision with your own echo** — touching your own ghost ends the loop in
   paradox.
3. **Must return to your exact starting point when the loop closes** — failing to do
   so also ends the loop in paradox, independent of whether the vault was beaten.

## Design Principle: "Presence, Not Objects"

Every obstacle in the game should require a **body physically present at a location**
to resolve — never something that could plausibly be summoned, unlocked, or moved
remotely by a spell like Accio. In-fiction this isn't an arbitrary rule: high-security
vaults are specifically warded against remote spellcasting on their own mechanisms, a
standard goblin countermeasure. Presence-only puzzles are simply what a
well-defended vault looks like, not a convenient invented exception.

## The Toolkit

A set of special abilities, each unlocked through story progression (not all
available from the start), each solving one distinct kind of problem and paying for
itself in a different cost — deliberately designed so no tool is a strictly better
version of another.

| Tool | Solves | Cost / Tradeoff |
|---|---|---|
| **Extended Rewind (illegal Time-Turner, 2x/3x budget)** | More time and distance to act within a job | A longer, harder-to-avoid ghost path; a tighter margin for returning in time |
| **Invisibility Cloak** | Safe *positioning* near the ghost or a guardian/patrol | Cannot act/interact while active — must reveal yourself to do anything |
| **Polyjuice Potion** | Safe *acting* in plain sight, disguised as goblin staff | Runs on its own separate timer; blocks actions requiring your true identity; requires having already obtained the disguise |
| **Apparition** | Crossing an otherwise-impossible distance or timing gap | Breaks concealment instantly (audible); only works to a location you've physically visited this job; many vaults ward against it entirely, so it isn't always available at all |
| **Pensieve** | Safely reviewing your own first-pass memory in advance, to scout the ghost's path | Costs real time from your loop budget to use |
| **Ward-Reader Spectacles** | Tracking multiple independently-moving guardians/patrols at once | Cannot detect anything magically concealed (cloaked or disguised) |
| **Animagus Form** | Bypassing physical obstacles no human form can (gaps, silent movement, reading as non-threatening to creatures) | No speech or hand-use in animal form; a single fixed form only; still detectable if behavior gives it away |
| **Protean Charm** | Sending a signal to your own past self, retroactively altering what the ghost does at a specific linked moment | A limited number of linked tokens; a real in-fiction cost to create each link |
| **Fidelius Charm** | Using knowledge your ghost could not have had (something learned only after the first pass, often via story progression) | Purely gated by narrative progress — unavailable until the story grants the relevant secret |

### Environmental / Non-Player Elements
- **Probity Probes:** Gringotts' own concealment-detecting devices, real canon
  hardware, stationed at certain vaults. Neutralize Cloak or Polyjuice in their zone,
  preventing any single tool from trivializing every job and encouraging tool
  combination.
- **Localized time-anomaly vaults:** independent of the player's personal rewind,
  some of the oldest vaults have their own residual temporal quirks (objects aging or
  reversing, self-cycling mechanisms) as pure atmosphere/puzzle texture.

## Structure: Hub and Spoke

- **Hub:** a single, recurring, evolving location — the apprentices' break room or a
  goblin overseer's office at Gringotts — that the player returns to between jobs. No
  NPC system planned for the initial build; the hub currently exists primarily as a
  framing/transition space, with room to add narrative dressing later.
- **Spokes:** individual, self-contained vault jobs, each built around one clear
  puzzle premise, generally requiring zero, one, or a deliberate combination of the
  tools above.

## Job Roadmap (early draft, subject to change)

1. **The Apprentice's Trial** — a training vault, not a live client job. Built to
   teach the twin-signature workaround with no real stakes. (First implemented case;
   see Additional Notes.)
2. **The Merchant's Strongbox** — first real client job, modest complexity.
3. **The Rival Curse-Breaker** — a competing team is racing you to the same vault.
4. **The Cursed Heirloom** — a bloodline curse guards this one; the apprentice turns
   out to be distantly related to its original owner.
5. **The Sunken Vault** — new environment, new hazard type (a submerged chamber,
   merpeople patrols instead of a lone guardian).
6. **The Vault That Shouldn't Exist** — finale: built by architects who had their own
   access to bilocation, centuries before Time-Turners existed as we know them.

## Additional Notes for Implementation

- Jobs should be independently playable/testable — no job should depend on shared
  state with another beyond narrative sequencing.
- Ghost replay is driven by a recorded position (and action) log, sampled at a fixed
  tick rate during the first pass, replayed in lockstep once the second pass begins.
- Fail states should be clearly attributable to one of the three foundational rules
  whenever possible, especially early in the game, so players learn the system
  through consequence rather than instruction.
- **"The Apprentice's Trial"** (the first implemented job) reskins an earlier
  Statute-of-Secrecy-flavored prototype: the guardian is now a **Sentinel**
  (animated construct, not a real monster), the roaming hazard is now a **Proctor**
  running inspection rounds (not a Muggle), and the collapsed bridge is now the
  vault's own **stone walkway**. The underlying mechanics are unchanged — this was a
  pure fiction reskin, not a redesign.
