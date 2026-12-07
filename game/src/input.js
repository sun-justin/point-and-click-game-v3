// SPDX-License-Identifier: 0BSD
// The Sunken Post Office — input: the mouse, the hover glow, the cursor
// label that says what answers back, and the keyboard (1-4, R, Esc, M).

import { HOTSPOTS, INVENTORY } from './config.js';
import { hotspotAt, clickHotspot, useItemOnItem, useItemAlone } from './world.js';
import { selectItem, hasItem } from './inventory.js';
import { nextLine } from './dialogue.js';
import { sfx, toggleMute } from './audio.js';

export function freshInput() {
  return { hover: null, hoverItem: null, mouse: { x: 0, y: 0 } };
}

// Where a canvas slot sits, for hit-testing the inventory strip.
// Slots start 90px in, after the "Satchel" label — keep in step with render.js.
export function slotRect(index) {
  return {
    x: INVENTORY.x + 90 + index * (INVENTORY.slot + INVENTORY.gap),
    y: INVENTORY.y,
    w: INVENTORY.slot,
    h: INVENTORY.slot,
  };
}

export function slotAt(game, x, y) {
  for (let i = 0; i < game.inventory.items.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

export function attachInput(game, canvas) {
  const input = game.input;

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    input.mouse = p;
    input.hover = hotspotAt(p.x, p.y);
    input.hoverItem = slotAt(game, p.x, p.y);
    canvas.style.cursor = input.hover || input.hoverItem >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    const slot = slotAt(game, p.x, p.y);
    if (slot >= 0) {
      const itemId = game.inventory.items[slot];
      if (game.inventory.selected && game.inventory.selected !== itemId) {
        useItemOnItem(game, game.inventory.selected, itemId);
      } else {
        selectItem(game.inventory, itemId);
        sfx('click');
      }
      return;
    }
    // A dialogue line showing: click anywhere else steps through it.
    if (game.dialogue.line) {
      nextLine(game.dialogue);
      sfx('click');
      return;
    }
    const hotspot = hotspotAt(p.x, p.y);
    if (hotspot) {
      const used = game.inventory.selected;
      clickHotspot(game, hotspot.id, used);
      game.inventory.selected = null;
      return;
    }
    // Clicked open water: put the selected item away.
    if (game.inventory.selected) {
      game.inventory.selected = null;
      sfx('click');
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (game.inventory.selected) game.inventory.selected = null;
      else nextLine(game.dialogue);
    } else if (event.key === 'r' || event.key === 'R') {
      game.restart();
    } else if (event.key === 'm' || event.key === 'M') {
      toggleMute();
    } else if (event.key >= '1' && event.key <= '4') {
      const index = Number(event.key) - 1;
      const itemId = game.inventory.items[index];
      if (itemId) {
        selectItem(game.inventory, itemId);
        sfx('click');
      }
    } else if (event.key === ' ' || event.key === 'Enter') {
      nextLine(game.dialogue);
      event.preventDefault();
    }
  });
}
