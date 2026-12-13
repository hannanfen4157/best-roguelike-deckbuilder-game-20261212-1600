# best-roguelike-deckbuilder-game-20261212-1600

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hannanfen4157/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/hannanfen4157/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# Gloambound

A lantern-lit roguelike deckbuilder. The Gloam has swallowed the sun and every lantern it could catch; you are the last keeper. Climb thirteen floors of haunted rooms on a branching map, fight candle-bats, wax golems and mirror wisps with a deck of ember and venom, draft new cards after every battle, collect rule-bending relics, rest, shop and gamble — then face the Gloam Devourer and relight the dawn, or be swallowed trying.

Every run is seeded: a new map, new encounters, new rewards. All art is drawn in code on canvas and every sound is synthesized with WebAudio — no assets, no network, fully offline.

## What's inside

- **33 original cards** across three rarities plus starters, every one upgradeable: multi-hit sparks, poison engines, thorn coats, energy tricks, powers and finishers.
- **Turn-based combat** with a hand, draw/discard/exhaust piles, an energy orb, Block, and status effects — Vulnerable, Weak, Poison, Strength, Dexterity, Thorns, Regen, Frail.
- **Readable enemy intents**: every foe telegraphs its next move, so each turn is a plan, not a guess.
- **A branching 13-floor map**: battles, elites, rest sites, a merchant, mystery events, treasure caches and a boss.
- **12 relics** that bend the rules, card rewards (choose 1 of 3, or skip), a shop with card removal, and rest-site upgrades.
- **12 hand-drawn creatures** including two elites and a three-eyed boss with swallowed lanterns glowing in its belly.
- Win and lose screens with full run stats and a score.

## Run it

```sh
node serve.ts
```

Then open <http://localhost:8080/>. (`node serve.ts --port 8902` picks another port.) Any static file server pointed at `game/` works too. Node 22 or later; no dependencies, no build step.

To produce the submission dossier:

```sh
node main.ts
```

This copies `game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `/output`) and writes `dossier.json`.

## Controls

- **Mouse**: click rooms on the map, click a card to play it, click an enemy to target it. Right-click cancels targeting.
- **1–9**: select/play the card in that hand slot. **Space** or **E**: end turn.
- **D**: view your deck. **H**: help. **M**: mute. **Esc**: cancel / close.
- Screenshot scenes: append `?shot=combat&seed=7` (also `map`, `reward`, `boss`) for deterministic staged states.

## Layout

- `game/src/data.js` — every card, enemy, relic and event as data.
- `game/src/state.js` — seeded RNG, map generation, and the combat engine.
- `game/src/art.js` — all illustration: keeper, creatures, icons, backdrop.
- `game/src/render.js` — every screen, card faces, HUD, tooltips.
- `game/src/main.js` — entrypoint: input, screen flow, effects.
- `game/src/audio.js` — synthesized WebAudio sound effects.
- `game/src/shots.js` — deterministic screenshot scenes.

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
