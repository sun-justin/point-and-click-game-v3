// SPDX-License-Identifier: 0BSD
// The Sunken Post Office — scene geometry, palette and hotspot layout.
// One painted scene, 1280x800: the reef post office, its counter, its
// window on the open water, and the sand floor where the mailboxes stand.
// The dialogue panel sits at y 648..728 and the inventory strip at 736..796.

export const VIEW = { width: 1280, height: 800 };

export const PALETTE = {
  waterTop: '#0b4f6c',
  waterMid: '#146c8e',
  waterDeep: '#0a3550',
  sand: '#d9b380',
  sandDark: '#b98f5e',
  wood: '#7a5230',
  woodLight: '#9c6b3f',
  woodDark: '#5d3c1e',
  coral: '#ff7f6b',
  coralDark: '#d95f4b',
  kelp: '#3fae7a',
  kelpDark: '#2b7d57',
  brass: '#e8b64c',
  brassDark: '#b98a2e',
  pearl: '#f6f0ff',
  octo: '#8a5fd6',
  octoDark: '#6b3fb0',
  naraSuit: '#f2a541',
  naraHelmet: '#cfe8f2',
  ink: '#12303f',
  paper: '#fdf3d8',
  panel: '#0d2f45',
  panelEdge: '#2e7ea6',
  bell: '#ffd76a',
};

// Hotspots: id, label shown by the cursor, shape (rect or circle) and
// geometry in scene coordinates. The scene itself is y 0..640; the sand
// band is y 556..640, the counter y 470..554, the dialogue panel and the
// inventory strip below it. Nothing playable hides under the panels.
export const HOTSPOTS = [
  { id: 'window', label: 'Look out the porthole', shape: 'circle', x: 640, y: 185, r: 118 },
  { id: 'bell', label: 'Ring the tide bell', shape: 'circle', x: 640, y: 78, r: 34 },
  { id: 'conch', label: 'Blow the conch shell', shape: 'circle', x: 1092, y: 148, r: 42 },
  { id: 'octo', label: 'Talk to Octo the postmaster', shape: 'circle', x: 985, y: 360, r: 100 },
  { id: 'nara', label: 'Nara, the diver-postal clerk', shape: 'circle', x: 170, y: 480, r: 95 },
  { id: 'sack', label: 'Open the mail sack', shape: 'rect', x: 300, y: 410, w: 140, h: 65 },
  { id: 'drawer', label: 'Open the stamp drawer', shape: 'rect', x: 560, y: 490, w: 160, h: 60 },
  { id: 'oyster', label: 'Look at the oyster', shape: 'circle', x: 1050, y: 585, r: 52 },
  { id: 'crab', label: 'Talk to Barnaby the hermit crab', shape: 'circle', x: 430, y: 585, r: 52 },
  { id: 'coralBox', label: 'Coral mailbox', shape: 'rect', x: 28, y: 460, w: 110, h: 120 },
  { id: 'kelpBox', label: 'Kelp mailbox', shape: 'rect', x: 1140, y: 460, w: 112, h: 120 },
  { id: 'seaweed', label: 'Swaying seaweed', shape: 'rect', x: 330, y: 480, w: 70, h: 120 },
  { id: 'anchor', label: 'The old anchor', shape: 'rect', x: 800, y: 500, w: 90, h: 110 },
];

// Inventory slot geometry, drawn by inventory.js.
export const INVENTORY = {
  x: 24, y: 740, slot: 56, gap: 10, slots: 6,
};

// The three letters and where each one goes.
export const LETTERS = [
  { id: 'letter-coral', to: 'Coral', box: 'coralBox', note: 'for the Coral Twins' },
  { id: 'letter-kelp', to: 'Kelp', box: 'kelpBox', note: 'for old Kelp the gardener' },
  { id: 'letter-whale', to: 'Whale', box: 'window', note: 'for Willa the whale' },
];

export const ITEM_DEFS = {
  letters: { name: 'Three letters', short: 'Letters', color: '#fdf3d8', kind: 'letters' },
  pearl: { name: 'A shining pearl', short: 'Pearl', color: '#f6f0ff', kind: 'pearl' },
  key: { name: 'Brass key', short: 'Key', color: '#e8b64c', kind: 'key' },
  stamp: { name: 'Brass stamp', short: 'Stamp', color: '#e8b64c', kind: 'stamp' },
};
