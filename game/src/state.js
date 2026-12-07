// SPDX-License-Identifier: 0BSD
// The Sunken Post Office — game state: the puzzle chain, the flags the
// NPCs remember, and the win check. Pure data and small helpers; no drawing.

import { LETTERS } from './config.js';

export function freshState() {
  return {
    // Story flags, in the order the puzzle chain opens them.
    talkedToOcto: false,
    hasLetters: false,
    conchBlown: false,
    oysterOpen: false,
    hasPearl: false,
    crabFed: false, // Barnaby got his pearl and handed over the key
    hasKey: false,
    drawerOpen: false,
    hasStamp: false,
    lettersStamped: false,
    delivered: { coralBox: false, kelpBox: false, window: false },
    bellRung: false,
    won: false,
    moves: 0,
    startedAt: Date.now(),
  };
}

export function deliveredCount(state) {
  return LETTERS.filter((letter) => state.delivered[letter.box]).length;
}

export function allDelivered(state) {
  return deliveredCount(state) === LETTERS.length;
}

export function lettersForBox(state, boxId) {
  return LETTERS.find((letter) => letter.box === boxId);
}

// The one-line objective the top bar shows; it follows the chain.
export function objectiveLine(state) {
  if (state.won) return 'All three letters delivered before the tide — the post office sings!';
  if (allDelivered(state)) return 'Every letter delivered! Ring the tide bell to close the day.';
  if (state.lettersStamped) return `Deliver the stamped letters: ${deliveredCount(state)} of 3 delivered.`;
  if (state.hasStamp) return 'Stamp the letters with the brass stamp.';
  if (state.drawerOpen) return 'Take the brass stamp from the drawer.';
  if (state.hasKey) return 'The stamp drawer is locked — the brass key should open it.';
  if (state.crabFed) return 'Barnaby gave you the brass key. Open the stamp drawer.';
  if (state.hasPearl) return 'Barnaby the hermit crab wants something shiny for his new shell.';
  if (state.oysterOpen) return 'The oyster is open — take the pearl inside.';
  if (state.conchBlown) return 'Something stirred in the oyster. Look at it.';
  if (state.hasLetters) return 'Ask Octo the postmaster what the letters need.';
  if (state.talkedToOcto) return 'Take the three letters from the mail sack.';
  return 'Talk to Octo the postmaster to start the day.';
}
