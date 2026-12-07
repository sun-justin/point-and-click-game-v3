[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/sun-justin/point-and-click-game-v3/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/sun-justin/point-and-click-game-v3/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

# The Sunken Post Office

Bounty: [Make the best point and click game](https://make.fun/c/best-point-and-click-game-20261206-2000)

An original point-and-click adventure, drawn entirely in code. Nara, a
diver-postal clerk, works the Sunken Post Office on the reef, and three
letters must reach their homes before the tide bell rings at dusk. Octo
the postmaster will not release a letter unstamped, the brass stamp is
locked in the drawer, the key belongs to Barnaby the hermit crab, and
Barnaby will only trade it for a pearl — and the only pearl on the reef
sleeps inside an oyster that opens for the conch's song.

Play the story, not the inventory: talk to Octo, take the letters from
the mail sack, blow the conch on the shelf so the oyster opens, carry the
pearl to Barnaby for his brass key, unlock the stamp drawer, press the
brass stamp on all three letters, then deliver them — to the coral
mailbox, the kelp mailbox, and Willa the whale at the porthole. Octo and
Barnaby remember everything you do for them, and their lines change as
the day goes on. Ring the tide bell when all three are delivered.

Click what glows: the porthole, the tide bell, the conch, Octo, Nara, the
mail sack, the stamp drawer, the oyster, Barnaby, both mailboxes, the
seaweed, and the old anchor. Keys 1–4 select inventory, R restarts, M
mutes, Esc puts an item away. No build step, no network: open
`game/index.html` in desktop Chrome and play. Sounds are synthesised
with Web Audio; there are no audio files.

## Layout

- `game/index.html` + `game/style.css` — the page around the canvas.
- `game/src/config.js` — scene geometry, hotspots and palette.
- `game/src/world.js` — what every hotspot does, and the puzzle chain.
- `game/src/dialogue.js` — dialogue, and the NPCs' memory of your deeds.
- `game/src/inventory.js` — the inventory strip and its items.
- `game/src/state.js` — the puzzle flags and the win check.
- `game/src/input.js` — mouse, hover glow, cursor labels, keyboard.
- `game/src/audio.js` — small synthesised sounds, Web Audio only.
- `game/src/render.js` — every pixel of the reef post office, drawn in canvas.
- `game/src/shots.js` — staged screenshot scenes (`?shot=cover|start|end`).
- `game/src/main.js` — boot and the one loop.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with `buildDossier` from
  `vendor/makefun-game.ts`.

## License

0BSD — see [LICENSE](LICENSE).
