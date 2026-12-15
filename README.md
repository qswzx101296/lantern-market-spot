# Lantern Market — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/qswzx101296/lantern-market-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/qswzx101296/lantern-market-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A cozy spot-the-difference game. Two near-identical festival-street pictures
sit side by side — the original on the left, a quietly altered copy on the
right — and seven sneaky changes hide in each scene: a lantern goes missing,
the moon turns into a crescent, a hanging sign changes its character, the
market cat's tail curls the other way… Click a difference in either picture
and a gold ring marks it on both, while the big counter up top tracks
"Found 3 / 7 · 4 remaining".

Everything is drawn with Canvas 2D vector shapes — no images, no libraries,
no network requests, system fonts only — and the sound effects are
synthesized with WebAudio. Lanterns sway, stars twinkle, and the cat blinks.

## Levels

1. **Lantern Market** — festival night on Lantern Street: stalls, jars,
   bunting, and the cat on its crates.
2. **Harbor at Dusk** — fishing boats coming home, a lighthouse, a gull
   with somewhere to be.
3. **Garden Tea House** — blossom, koi, a stone lantern, and quiet tea.

Each level has 7 differences, 3 hints, a count-up timer, and a score that
rewards speed and accuracy (wrong clicks add 5 seconds and cost points;
hints cost points too). Finish a level to earn 1–3 stars; finish all three
for the festival results card.

## Controls

- **Click / tap** either picture on a difference to ring it on both.
- **H** or the Hint button — pulse a ring around one unfound difference
  (3 per level).
- **R** — restart the current level. **P** / **Esc** — pause.
- **M** or the ♪ button — mute. **Enter** / **Space** — advance menus.

## Run

```sh
node serve.ts
```

Then open http://localhost:8080 in a browser. (`?seed=N` changes the
decorative scatter; `?shot=start|play|play2|end` stages the screenshot
scenes listed in `shots.json`.)

## Layout

- `game/index.html` — the page; `game/src/` — ES modules: `config` (layout),
  `levels` (scenes + the seven differences each), `scene` (the vector
  painter), `game` (pure rules/state), `render` (HUD, rings, cards),
  `input`, `audio`, `shots`, `main`.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to the
  output directory and writes `dossier.json` with the vendored make.fun
  library in `vendor/`.
- `screenshots/` — menu, two mid-hunt scenes, and the final results.
