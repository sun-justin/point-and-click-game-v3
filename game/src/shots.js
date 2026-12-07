// SPDX-License-Identifier: 0BSD
// The Sunken Post Office — staged screenshot scenes. `?shot=cover` shows
// the game mid-puzzle (letters and pearl in the satchel, Barnaby waiting),
// `?shot=start` the first morning, `?shot=end` the tide bell rung.
// These only stage state for the maker's screenshots; the game is the same.

import { sayNow } from './dialogue.js';
import { addItem } from './inventory.js';

export function stageShot(game, name) {
  const { state, dialogue, inventory } = game;
  if (name === 'start') {
    sayNow(dialogue, 'Octo', 'Morning, Nara! Three letters came in with the dawn current, and the tide bell rings at dusk. Take them from the sack.');
    state.talkedToOcto = true;
    return true;
  }
  if (name === 'cover') {
    // Mid-game: letters taken, conch blown, oyster open, pearl in hand,
    // Barnaby eyeing it — dialogue, two inventory objects, hotspots glowing.
    state.talkedToOcto = true;
    state.hasLetters = true;
    addItem(inventory, 'letters');
    state.conchBlown = true;
    state.oysterOpen = true;
    state.hasPearl = true;
    addItem(inventory, 'pearl');
    game.input.hover = { id: 'crab', label: 'Talk to Barnaby the hermit crab', shape: 'circle', x: 430, y: 585, r: 52 };
    game.input.mouse = { x: 430, y: 585 };
    sayNow(dialogue, 'Barnaby', 'Oh! Oh, a pearl! Give it here and the brass key is yours — I have carried it for years and never once lost it.');
    return true;
  }
  if (name === 'end') {
    state.talkedToOcto = true;
    state.hasLetters = true;
    addItem(inventory, 'letters');
    state.conchBlown = true;
    state.oysterOpen = true;
    state.hasPearl = true;
    state.crabFed = true;
    state.hasKey = true;
    state.drawerOpen = true;
    state.hasStamp = true;
    addItem(inventory, 'stamp');
    state.lettersStamped = true;
    state.delivered = { coralBox: true, kelpBox: true, window: true };
    state.bellRung = true;
    state.won = true;
    state.moves = 24;
    state.startedAt = Date.now() - 187000; // a believable play time for the shot
    sayNow(dialogue, 'Octo', 'The tide bell! Listen — the whole reef is cheering. Three letters delivered, Nara. The post office sings!');
    return true;
  }
  return false;
}
