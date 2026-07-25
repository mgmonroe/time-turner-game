# Hermione's Time Turner

A browser-based puzzle game built around a record/rewind/replay time-loop
mechanic: play a scene once, rewind, then work alongside an exact replay of
your own past actions ("the ghost") to solve what a single pass couldn't.

The player is a newly recruited Unspeakable, using an illegal long-range
Time-Turner to quietly avert Statute-of-Secrecy breaches before they're ever
witnessed. See [`game_design_brief.md`](./game_design_brief.md) for the full
narrative and design brief, and [`CLAUDE.md`](./CLAUDE.md) for the technical
architecture.

## Status

One playable case, "The Collapsed Bridge." Built with vanilla TypeScript and
HTML5 Canvas 2D — no game engine, no runtime dependencies.

## Running locally

```bash
npm install
npm run dev
```

Then open the printed local URL (Vite's default is http://localhost:5173).

Other scripts:

```bash
npm run build    # typecheck (tsc) + production build
npm run preview  # preview the production build
```

## Controls

- **Arrow keys / WASD** — move
- **1** (near the troll) — cast the Concealment Charm
- **E** (near the bridge) — repair it
- **R** — rewind (starts the second pass)
- **Enter** — restart the case

## Disclaimer

This is a personal, non-commercial fan project inspired by the Harry Potter
book series. All Harry Potter-related names, characters, and concepts are
the intellectual property of J.K. Rowling and Warner Bros. This project is
not affiliated with, endorsed by, or connected to the rights holders, and
is shared purely for personal/educational purposes.

## License

MIT — see [`LICENSE`](./LICENSE).
