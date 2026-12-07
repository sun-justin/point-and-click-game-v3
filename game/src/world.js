// SPDX-License-Identifier: 0BSD
// The Sunken Post Office — the world: what every hotspot does. Clicks
// solve the puzzle from the story, never by combining everything with
// everything: the conch wakes the oyster, the pearl buys the key, the key
// opens the drawer, the stamp frees the letters, the letters find their homes.

import { HOTSPOTS, LETTERS } from './config.js';
import { say, nextLine, octoLines, barnabyLines, naraLine } from './dialogue.js';
import { addItem, removeItem, hasItem } from './inventory.js';
import { allDelivered, deliveredCount, lettersForBox } from './state.js';
import { sfx } from './audio.js';

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (h.shape === 'circle') {
      const dx = x - h.x, dy = y - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    } else if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      return h;
    }
  }
  return null;
}

// One click on a hotspot, with the selected inventory item (or null).
// Returns true when the click did something worth a move.
export function clickHotspot(game, hotspotId, usedItem) {
  const { state, dialogue, inventory } = game;
  state.moves++;
  switch (hotspotId) {
    case 'octo': {
      const [s, l] = octoLines(state);
      say(dialogue, s, l);
      if (!state.talkedToOcto) state.talkedToOcto = true;
      sfx('talk');
      return true;
    }
    case 'nara': {
      if (state.won) say(dialogue, ...naraLine('Three letters delivered, tide beaten, and not one stamp smudged. Best day at the post office yet.'));
      else if (state.hasLetters) say(dialogue, ...naraLine('Letters in hand. Stamp them, deliver them, ring the bell. That is the whole job — and the whole joy of it.'));
      else say(dialogue, ...naraLine('Nara, diver-postal clerk of the reef. My helmet never leaks and my letters never sink.'));
      sfx('talk');
      return true;
    }
    case 'sack': {
      if (!state.talkedToOcto) {
        say(dialogue, ...naraLine('Octo should tell me about the day first — he hates it when I grab the sack before hello.'));
        return true;
      }
      if (state.hasLetters) {
        say(dialogue, ...naraLine('The sack is empty now. All three letters are in my satchel.'));
        return true;
      }
      state.hasLetters = true;
      addItem(inventory, 'letters');
      say(dialogue, ...naraLine('Three letters: one for the Coral Twins, one for old Kelp, one for Willa the whale. They need the brass stamp first.'));
      sfx('paper');
      return true;
    }
    case 'conch': {
      if (state.conchBlown) {
        say(dialogue, ...naraLine('The conch has sung already. The oyster heard it — look inside.'));
        return true;
      }
      state.conchBlown = true;
      state.oysterOpen = true;
      say(dialogue, ...naraLine('The conch sings low and long — and the oyster on the sand slowly opens its shell!'));
      sfx('conch');
      return true;
    }
    case 'oyster': {
      if (state.hasPearl) {
        say(dialogue, ...naraLine('The oyster is empty now, but it hums a little, pleased with itself.'));
        return true;
      }
      if (!state.oysterOpen) {
        say(dialogue, ...naraLine('The oyster is shut tight. Something musical might coax it open — the conch on the shelf, perhaps.'));
        return true;
      }
      state.hasPearl = true;
      addItem(inventory, 'pearl');
      say(dialogue, ...naraLine('A pearl! Round, shining, and just the size of a hermit crab\'s dream.'));
      sfx('pearl');
      return true;
    }
    case 'crab': {
      if (state.crabFed) {
        const [s, l] = barnabyLines(state);
        say(dialogue, s, l);
        return true;
      }
      if (usedItem === 'pearl' || state.hasPearl) {
        state.crabFed = true;
        state.hasKey = true;
        removeItem(inventory, 'pearl');
        addItem(inventory, 'key');
        const [s, l] = barnabyLines(state);
        say(dialogue, s, l);
        say(dialogue, ...naraLine('The brass key is mine. Now the stamp drawer, middle of the counter.'));
        sfx('trade');
        return true;
      }
      const [s, l] = barnabyLines(state);
      say(dialogue, s, l);
      sfx('talk');
      return true;
    }
    case 'drawer': {
      if (state.hasStamp) {
        say(dialogue, ...naraLine('The drawer stands open and empty — the stamp is in my satchel where it belongs.'));
        return true;
      }
      if (usedItem === 'key' || state.hasKey) {
        state.drawerOpen = true;
        state.hasStamp = true;
        removeItem(inventory, 'key');
        addItem(inventory, 'stamp');
        say(dialogue, ...naraLine('The key turns! Inside: the brass stamp, warm as sunlight, with our little sun carved on its face.'));
        sfx('unlock');
        return true;
      }
      if (state.drawerOpen) {
        say(dialogue, ...naraLine('The drawer is unlocked but the stamp is still inside — take it!'));
        state.hasStamp = true;
        addItem(inventory, 'stamp');
        return true;
      }
      say(dialogue, ...naraLine('Locked. The stamp drawer only opens for the brass key — and Barnaby the crab carries that.'));
      sfx('locked');
      return true;
    }
    case 'coralBox':
    case 'kelpBox':
    case 'window': {
      return deliverLetter(game, hotspotId, usedItem);
    }
    case 'bell': {
      if (state.won) {
        say(dialogue, ...naraLine('The bell has rung, the tide has turned, and every letter is home.'));
        return true;
      }
      if (allDelivered(state)) {
        state.bellRung = true;
        state.won = true;
        const seconds = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
        say(dialogue, 'Octo', `The tide bell! Listen — the whole reef is cheering. Three letters delivered in ${seconds} seconds, Nara. The post office sings!`);
        sfx('bell');
        return true;
      }
      say(dialogue, ...naraLine(`The tide bell rings only when every letter is delivered — ${deliveredCount(state)} of 3 so far.`));
      sfx('locked');
      return true;
    }
    case 'seaweed': {
      say(dialogue, ...naraLine('The seaweed sways in the current, spelling out nothing at all — but very prettily.'));
      return true;
    }
    case 'anchor': {
      say(dialogue, ...naraLine('The old anchor holds the post office to the reef. It has held for a hundred years and one very good storm.'));
      return true;
    }
    default:
      return false;
  }
}

function deliverLetter(game, boxId, usedItem) {
  const { state, dialogue, inventory } = game;
  const letter = lettersForBox(state, boxId);
  if (state.delivered[boxId]) {
    say(dialogue, ...naraLine(`That letter is already delivered — ${letter.to} has it, and is smiling.`));
    return true;
  }
  if (!state.hasLetters) {
    say(dialogue, ...naraLine('Nothing to deliver yet. The letters are still in the mail sack.'));
    return true;
  }
  if (!state.lettersStamped) {
    say(dialogue, ...naraLine('Not yet — an unstamped letter is just paper. The brass stamp must kiss it first.'));
    return true;
  }
  state.delivered[boxId] = true;
  const n = deliveredCount(state);
  if (boxId === 'window') {
    say(dialogue, 'Willa', 'A letter for me! *happy whale song* Tell Octo the reef post office is the finest in all seven seas!');
  } else if (boxId === 'coralBox') {
    say(dialogue, 'Coral Twins', 'A letter! A letter! We will read it twice and keep it forever!');
  } else {
    say(dialogue, 'Old Kelp', 'Ah, a letter. I shall read it in the sunniest patch of the garden. Thank you, little clerk.');
  }
  if (allDelivered(state)) {
    say(dialogue, ...naraLine('That is all three! Now ring the tide bell and close the day.'));
  } else {
    say(dialogue, ...naraLine(`${n} of 3 delivered. ${3 - n} to go.`));
  }
  sfx('deliver');
  return true;
}

// Using an inventory item on another inventory item (stamp + letters).
export function useItemOnItem(game, itemId, targetId) {
  const { state, dialogue, inventory } = game;
  if ((itemId === 'stamp' && targetId === 'letters') || (itemId === 'letters' && targetId === 'stamp')) {
    if (!state.hasStamp || !state.hasLetters) return false;
    if (state.lettersStamped) {
      say(dialogue, ...naraLine('Already stamped — three little brass suns, bright as morning.'));
      return true;
    }
    state.lettersStamped = true;
    inventory.selected = null;
    say(dialogue, ...naraLine('THUMP. THUMP. THUMP. Three brass suns, one on each letter. Now deliver them!'));
    sfx('stamp');
    return true;
  }
  if (itemId === 'pearl' && targetId === 'letters') {
    say(dialogue, ...naraLine('The pearl is not for the letters — Barnaby the crab has been dreaming of it.'));
    return true;
  }
  say(dialogue, ...naraLine('Those two do not belong together.'));
  return true;
}

// Clicking the letters themselves in the inventory, or the stamp alone.
export function useItemAlone(game, itemId) {
  const { state, dialogue } = game;
  if (itemId === 'letters') {
    if (state.lettersStamped) say(dialogue, ...naraLine('Three letters, stamped with brass suns, ready for the coral box, the kelp box, and Willa at the window.'));
    else say(dialogue, ...naraLine('Three letters, unstamped. Octo says no letter leaves without the brass sun.'));
    return true;
  }
  if (itemId === 'stamp') {
    say(dialogue, ...naraLine('The brass stamp. Press it on the letters to mark them ready.'));
    return true;
  }
  return false;
}

export { nextLine };
