[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/zziayindu/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/zziayindu/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# TIDELAMP — Keeper of the Last Light

An original point-and-click adventure for the [make.fun best-point-and-click-game-20261206-2000 bounty](https://make.fun/bounty/best-point-and-click-game-20261206-2000) ($100 prize pool).

You are Wren, the new keeper's apprentice at a tide-lamp lighthouse on a black-water night. The lamp is cold, the tide-ship Marrow is due at dawn, and Old Keeper Bram remembers everything you do.

## The one rule

**Do the lamp jobs in story order — oil, wind, align, light — before dawn.**

The journal says how; Bram says why. A clockwork wound before its lamp is oiled will seize and sulk for a week, and the lens must sit on the **red** buoy — white marks the sandbar.

## How to play

- **Click** a hotspot to explore it, talk to Bram, or use a selected object on it.
- **Click an inventory object** (or press `1` / `2`) to select it, then click a hotspot to use it.
- **Tab** cycles hotspots, **Enter** activates the focused one, **J** opens the keeper's journal, **Esc** closes panels, **M** mutes.
- Every job costs one hour of night. Dawn arrives after 12 hours — if the lamp is still cold, the Marrow rounds the rocks in the dark, and the settlement screen tells you exactly what went wrong and how to fix it.

## What is in the game

- A painted lamp room: the great lamp, the clockwork, the lens cabinet, the storm glass, the sea window with its red buoy — and Bram himself, lantern in hand.
- An NPC who remembers: Bram's lines change after each step (gave oil? wound the clock? aligned the lens?).
- A keeper's journal with four clue entries, filled in as you discover them.
- Two inventory objects (a dented oil can, a heavy brass key) and four story-order puzzle steps.
- A night meter that matters, a score breakdown at settlement, and WebAudio synth blips (no audio files).

## Run it

```sh
node serve.mjs   # serves game/ on http://127.0.0.1:8080
```

Open `game/index.html` in desktop Chrome — or run the server above and open http://127.0.0.1:8080. Static files only, no network requests.

## Layout

- `game/index.html` — the page; `game/src/main.js` — loop + state machine
- `game/src/config.js` — scene data: hotspots, dialogue, journal entries
- `game/src/dialogue.js` — Bram's lines + NPC memory flags
- `game/src/inventory.js` — the two objects + select/use
- `game/src/puzzles.js` — story-order progress + night clock
- `game/src/renderScene.js` — the painted lamp room
- `game/src/renderKeeper.js` — Old Keeper Bram, the NPC who remembers
- `game/src/renderHud.js` — night meter, objective, dialogue, inventory, title
- `game/src/renderJournal.js` — the keeper's journal page
- `game/src/renderSettle.js` — the settlement screen
- `game/src/audio.js` — WebAudio synth blips; `game/src/random.js` — seeded RNG
- `main.ts` — hands the entry in (copies `game/` + `screenshots/` to the output dir, writes `dossier.json`)
- `screenshots/` — four real renders taken in headless Chrome (cover, dawn-fail, journal, settlement)

## License

MIT — see `LICENSE`.
