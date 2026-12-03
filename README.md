[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Joppy26/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Joppy26/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Wordgyre — the word game where the ring turns

An original browser word game built for the make.fun bounty
[Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
No install, no network, no account: open `game/index.html` and play.

## The twist

Twelve letters sit on a ring. You trace words as **arcs of the ring** — each
letter must touch the last one you traced, either way round — and every word
you score **turns the whole ring one step** and replaces your used tiles with
fresh letters. The board you just read is gone after every word, so you are
always reading a new ring, never grinding one static grid.

## Rules

- Trace an arc on the ring to spell a word, 3 letters or more. The word must
  run along the ring, either way round, and no tile twice.
- A word must be in the game's word list and can be found only once per round.
- **Key letter pays double.** The letter in the middle of the ring is the
  round's key letter; any word holding it scores twice its letters.
- **Loop bonus.** A word that crosses the seam where the ring joins (it uses
  both ends of the ring) earns +10.
- **120 seconds.** Score as many words as you can before time runs out. A ring
  with no word left in it is re-dealt fresh, so you are never stuck.

Letter points follow the familiar tile-game shape: common letters are worth 1,
rare letters up to 10.

## Controls

- **Mouse:** click a tile to add it to the word; click a traced tile to take
  the trace back to before it.
- **Keyboard:** type a letter to trace the matching tile next to the arc,
  Enter to submit, Backspace to undo, Esc to clear.

## How to play locally

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. Or open `game/index.html`
directly from any static file server. The game needs no network: every script,
style and sound is a file under `game/` (sounds are synthesised in the browser
with the Web Audio API).

## Files

- `game/index.html` — the page.
- `game/style.css` — how the game looks.
- `game/src/words.js` — the word list.
- `game/src/letters.js` — the letter bag and point values.
- `game/src/rng.js` — the seeded random-number generator.
- `game/src/ring.js` — the 12-letter ring, arc tracing, and the turn.
- `game/src/game.js` — the rules of one round: scoring, timer, validation.
- `game/src/render.js` — the screens, the ring tiles, and the word lists.
- `game/src/sound.js` — the blips and chimes, made with the Web Audio API.
- `game/src/shots.js` — deterministic demo states for the screenshots.
- `game/src/main.js` — boots the game and wires mouse and keyboard.
- `main.ts` — hands the entry in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with the vendored make.fun
  library (`vendor/makefun-game.ts`).
- `screenshots/` — three real renders of the game in a browser: the
  how-to-play screen, a round in progress, and the end of a round.

## License

MIT — see [LICENSE](LICENSE).
