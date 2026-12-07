// SPDX-License-Identifier: 0BSD
// The Sunken Post Office — boot and the one loop. Builds the game object,
// wires input, stages `?shot=` scenes for screenshots, and paints every
// animation frame. No build step, no network: open game/index.html and play.

import { VIEW } from './config.js';
import { freshState } from './state.js';
import { freshDialogue, say } from './dialogue.js';
import { freshInventory } from './inventory.js';
import { freshInput, attachInput } from './input.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';
import { ambientBubble } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

function buildGame() {
  const game = {
    canvas,
    ctx,
    state: freshState(),
    dialogue: freshDialogue(),
    inventory: freshInventory(),
    input: freshInput(),
    restart() {
      // Reset in place: input stays attached once, so no listener piles up.
      game.state = freshState();
      game.dialogue = freshDialogue();
      game.inventory = freshInventory();
      game.input.hover = null;
      game.input.hoverItem = null;
      say(game.dialogue, 'Octo', 'Morning, Nara! Three letters came in with the dawn current, and the tide bell rings at dusk. Take them from the sack.');
      game.state.talkedToOcto = true;
    },
  };
  attachInput(game, canvas);
  return game;
}

let game = buildGame();

// Opening line: the day starts the moment the page opens.
say(game.dialogue, 'Octo', 'Morning, Nara! Three letters came in with the dawn current, and the tide bell rings at dusk. Take them from the sack.');
game.state.talkedToOcto = true;

// Staged scenes for the maker's screenshots: ?shot=cover|start|end.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) stageShot(game, shot);

// A gentle bubble now and then, so the reef always feels alive.
let lastBubble = 0;
function loop(now) {
  drawScene(game, now);
  if (now - lastBubble > 2600) {
    lastBubble = now;
    ambientBubble();
  }
  if (status) {
    status.textContent = game.state.won
      ? 'All three letters delivered! Press R to play again.'
      : 'The Sunken Post Office — click what glows.';
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
