[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/u51ac/lullock-entry/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/u51ac/lullock-entry/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

# Lullock — a slow puzzle for switching off

A complete, original, playable web app for desktop Chrome. No install, no network.

## How to open it

Serve the `game/` folder with any static HTTP server and open `index.html`, for example:

```sh
node serve.ts
# then open http://localhost:8080
```

Or: `python3 -m http.server 8080 --directory game` and open http://localhost:8080.

## How a session goes

One slow rotating puzzle. A moth drifts around a quiet moon dial; drag the ring
(or use the arrow keys) to turn it gently and bring the glowing petal to the
moth. Each time a petal rests, it stays lit, a soft chime sounds, and the room
dims one step while the ambient tone grows quieter. After six petals rest, the
session closes on a short breathing cue — a circle that slowly expands and
contracts, "breathe in… breathe out…", three slow breaths — then "good night".

There is no score, no timer, no fail state and no fast action. The whole point
is a calm wind-down for an adult who plays to switch off.

## Controls

- Drag the ring with mouse or touch, or turn it with the ← / → arrow keys.
- `M` toggles the sound (the soft ambient pad starts after your first gesture).
- Click "begin again" on the closing screen, or reload, for a new session.

## Screenshots

`?shot=start`, `?shot=play` and `?shot=end` (with `&seed=N`) stage the three
moments of a session — the bright opening, the dimmed middle, and the closing
breathing cue — for a deterministic screenshot.
