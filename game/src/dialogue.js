// SPDX-License-Identifier: 0BSD
// The Sunken Post Office — dialogue: the line queue the panel shows and
// the NPCs' memory. Octo and Barnaby change what they say after each deed.

export function freshDialogue() {
  return { queue: [], speaker: '', line: '', shownAt: 0 };
}

// Say one line now, or queue several and let the panel step through them.
export function say(dialogue, speaker, line) {
  dialogue.queue.push({ speaker, line });
  if (!dialogue.line) nextLine(dialogue);
}

// Replace whatever line is showing right now (staged screenshot scenes).
export function sayNow(dialogue, speaker, line) {
  dialogue.queue = [];
  dialogue.speaker = speaker;
  dialogue.line = line;
  dialogue.shownAt = Date.now();
}

export function nextLine(dialogue) {
  const next = dialogue.queue.shift();
  if (next) {
    dialogue.speaker = next.speaker;
    dialogue.line = next.line;
    dialogue.shownAt = Date.now();
  } else {
    dialogue.speaker = '';
    dialogue.line = '';
  }
}

export function hasDialogue(dialogue) {
  return dialogue.line !== '';
}

// Octo remembers: greeting, after the letters are taken, after stamping,
// after each delivery, and when the day is done.
export function octoLines(state) {
  if (state.won) return ['Octo', 'Three letters, three smiles, one tide beaten. Nara, you are the finest clerk this reef has ever had.'];
  if (state.lettersStamped && !state.hasLetters) return ['Octo', 'Stamped and ready! Off you go — the coral twins hate waiting.'];
  if (state.lettersStamped) {
    const n = state.delivered.coralBox + state.delivered.kelpBox + state.delivered.window;
    if (n === 0) return ['Octo', 'Stamped, sealed, and shining! Deliver them: coral box, kelp box, and Willa at the window.'];
    return ['Octo', `That is ${n} of 3 delivered. The tide will not wait, but you are faster than the tide.`];
  }
  if (state.hasStamp) return ['Octo', 'The stamp! Press it on the letters, Nara — every letter leaves here with our brass sun on it.'];
  if (state.drawerOpen) return ['Octo', 'There it is, the old brass stamp. My grandmother used it on letters to the surface world.'];
  if (state.hasKey) return ['Octo', 'A brass key! That opens the stamp drawer, middle of the counter. Go on.'];
  if (state.crabFed) return ['Octo', 'Barnaby parted with his key? The pearl must have been a beauty. The drawer, Nara!'];
  if (state.hasPearl) return ['Octo', 'A pearl! Barnaby has wanted one for his new shell since spring. He will trade for it, I promise you.'];
  if (state.hasLetters) return ['Octo', 'Letters are not letters until they are stamped. The brass stamp sleeps in the drawer — locked, and the key is with Barnaby.'];
  if (state.talkedToOcto) return ['Octo', 'Three letters in the sack: coral twins, old Kelp, and Willa the whale. Take them, then we stamp them.'];
  return ['Octo', 'Morning, Nara! Three letters came in with the dawn current, and the tide bell rings at dusk. Take them from the sack.'];
}

// Barnaby remembers the pearl, and the key he gave for it.
export function barnabyLines(state) {
  if (state.crabFed) return ['Barnaby', 'The key is yours, the pearl is mine, and my new shell will be the envy of the whole reef. Fair trade!'];
  if (state.hasPearl) return ['Barnaby', 'Oh! Oh, a pearl! Give it here and the brass key is yours — I have carried it for years and never once lost it.'];
  return ['Barnaby', 'A key? Yes, I have a brass key. But a crab needs something shiny for his new shell first. A pearl would do nicely.'];
}

export function naraLine(text) {
  return ['Nara', text];
}
