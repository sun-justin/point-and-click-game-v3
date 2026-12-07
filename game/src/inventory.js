// SPDX-License-Identifier: 0BSD
// The Sunken Post Office — inventory: the strip at the bottom of the
// canvas, its items, and which one is selected for use on a hotspot.

import { ITEM_DEFS } from './config.js';

export function freshInventory() {
  return { items: [], selected: null };
}

export function addItem(inventory, id) {
  if (!inventory.items.includes(id)) inventory.items.push(id);
  return inventory.items;
}

export function removeItem(inventory, id) {
  inventory.items = inventory.items.filter((item) => item !== id);
  if (inventory.selected === id) inventory.selected = null;
}

export function hasItem(inventory, id) {
  return inventory.items.includes(id);
}

export function selectItem(inventory, id) {
  inventory.selected = inventory.selected === id ? null : id;
}

export function itemName(id) {
  return ITEM_DEFS[id] ? ITEM_DEFS[id].name : id;
}

export function itemShort(id) {
  return ITEM_DEFS[id] ? ITEM_DEFS[id].short : id;
}

export function itemColor(id) {
  return ITEM_DEFS[id] ? ITEM_DEFS[id].color : '#ffffff';
}
