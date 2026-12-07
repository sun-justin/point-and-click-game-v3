// SPDX-License-Identifier: 0BSD
// The Sunken Post Office — render: every pixel of the reef post office,
// painted in canvas. Water, light, sand, the counter, the porthole with
// Willa the whale, Octo, Nara, Barnaby, the mailboxes, the dialogue panel
// and the inventory strip. No images: it is all drawn here.

import { VIEW, PALETTE, HOTSPOTS, INVENTORY } from './config.js';
import { objectiveLine, deliveredCount } from './state.js';
import { itemShort, itemColor } from './inventory.js';

const TAU = Math.PI * 2;

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'left', weight = 'normal') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, x, y, maxWidth, size, color, lineHeight) {
  ctx.fillStyle = color;
  ctx.font = `${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

export function drawScene(game, t) {
  const { ctx } = game;
  const { state, dialogue, inventory, input } = game;
  drawWater(ctx, t);
  drawWindow(ctx, state, t);
  drawBell(ctx, state, t);
  drawShelf(ctx, state, t);
  drawSand(ctx, t);
  drawSeaweed(ctx, t);
  drawAnchor(ctx);
  drawCoralBox(ctx, state, t);
  drawKelpBox(ctx, state, t);
  drawOyster(ctx, state, t);
  drawCrab(ctx, state, t);
  drawCounter(ctx, state, t);
  drawNara(ctx, t);
  drawOcto(ctx, state, t);
  drawBubbles(ctx, t);
  drawHoverGlow(ctx, input, t);
  drawObjective(ctx, state);
  drawDialogue(ctx, dialogue);
  drawInventory(ctx, inventory, input);
  drawCursorLabel(ctx, input);
  if (state.won) drawWinBanner(ctx, state, t);
}

function drawWater(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 640);
  g.addColorStop(0, PALETTE.waterTop);
  g.addColorStop(0.55, PALETTE.waterMid);
  g.addColorStop(1, PALETTE.waterDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 640);
  // God rays from the surface, drifting slowly.
  ctx.save();
  ctx.globalAlpha = 0.10;
  ctx.fillStyle = '#bfe8ff';
  for (let i = 0; i < 5; i++) {
    const x = 180 + i * 240 + Math.sin(t * 0.0004 + i * 1.7) * 30;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 70, 0);
    ctx.lineTo(x + 190, 640);
    ctx.lineTo(x + 60, 640);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // Distant fish silhouettes.
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#06283d';
  for (let i = 0; i < 4; i++) {
    const fx = ((t * 0.02 + i * 340) % 1400) - 60;
    const fy = 90 + i * 55;
    ellipse(ctx, fx, fy, 26, 9);
    ctx.beginPath();
    ctx.moveTo(fx - 24, fy);
    ctx.lineTo(fx - 38, fy - 10);
    ctx.lineTo(fx - 38, fy + 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawWindow(ctx, state, t) {
  // Brass porthole ring.
  ctx.fillStyle = PALETTE.brassDark;
  circle(ctx, 640, 185, 126);
  ctx.fillStyle = PALETTE.brass;
  circle(ctx, 640, 185, 118);
  // Open water inside.
  const g = ctx.createLinearGradient(0, 70, 0, 300);
  g.addColorStop(0, '#2fa8d8');
  g.addColorStop(1, '#0d5f8a');
  ctx.fillStyle = g;
  circle(ctx, 640, 185, 106);
  ctx.save();
  ctx.beginPath();
  ctx.arc(640, 185, 106, 0, TAU);
  ctx.clip();
  // Willa the whale, bobbing in the porthole.
  const wy = 200 + Math.sin(t * 0.0009) * 8;
  ctx.fillStyle = '#7fa8c9';
  ellipse(ctx, 640, wy, 105, 52);
  ctx.fillStyle = '#a8c8de';
  ellipse(ctx, 640, wy + 26, 88, 26);
  // Tail.
  ctx.fillStyle = '#7fa8c9';
  ctx.beginPath();
  ctx.moveTo(545, wy - 6);
  ctx.lineTo(505, wy - 34);
  ctx.lineTo(520, wy + 2);
  ctx.lineTo(505, wy + 30);
  ctx.lineTo(545, wy + 10);
  ctx.closePath();
  ctx.fill();
  // Eye and smile.
  ctx.fillStyle = '#12303f';
  circle(ctx, 700, wy - 12, 5);
  ctx.strokeStyle = '#12303f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(706, wy + 8, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // A delivered letter makes Willa wear a little mail cap.
  if (state.delivered.window) {
    ctx.fillStyle = PALETTE.coral;
    ctx.beginPath();
    ctx.moveTo(676, wy - 52);
    ctx.lineTo(724, wy - 52);
    ctx.lineTo(700, wy - 78);
    ctx.closePath();
    ctx.fill();
  }
  // Porthole bolts.
  ctx.fillStyle = PALETTE.brassDark;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    circle(ctx, 640 + Math.cos(a) * 112, 185 + Math.sin(a) * 112, 5);
  }
  ctx.restore();
  text(ctx, 'Willa the whale', 640, 322, 15, '#cfe8f2', 'center', 'italic');
}

function drawBell(ctx, state, t) {
  const ready = state.delivered.coralBox && state.delivered.kelpBox && state.delivered.window;
  const swing = state.won ? Math.sin(t * 0.008) * 0.25 : Math.sin(t * 0.001) * 0.03;
  ctx.save();
  ctx.translate(640, 46);
  ctx.rotate(swing);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.lineTo(0, -18);
  ctx.stroke();
  ctx.fillStyle = ready || state.won ? PALETTE.bell : '#8a6a2e';
  ctx.beginPath();
  ctx.moveTo(-30, 16);
  ctx.quadraticCurveTo(-26, -16, 0, -18);
  ctx.quadraticCurveTo(26, -16, 30, 16);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-34, 12, 68, 8);
  ctx.fillStyle = '#fff3c4';
  circle(ctx, 0, 26, 6);
  ctx.restore();
  if (ready && !state.won) {
    ctx.save();
    ctx.globalAlpha = 0.6 + Math.sin(t * 0.006) * 0.3;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, 78, 44, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

function drawShelf(ctx, state, t) {
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(1020, 180, 170, 14);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(1020, 172, 170, 8);
  // The conch shell, glowing faintly until it is blown.
  const glow = state.conchBlown ? 0 : 0.5 + Math.sin(t * 0.004) * 0.3;
  if (!state.conchBlown) {
    ctx.save();
    ctx.globalAlpha = glow * 0.5;
    ctx.fillStyle = '#ffd76a';
    circle(ctx, 1092, 148, 52);
    ctx.restore();
  }
  ctx.fillStyle = '#f7e3c8';
  ctx.beginPath();
  ctx.moveTo(1062, 168);
  ctx.quadraticCurveTo(1052, 120, 1092, 118);
  ctx.quadraticCurveTo(1132, 120, 1122, 168);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d9a06a';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(1092, 150, 14 + i * 9, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  text(ctx, 'the conch', 1092, 210, 13, '#cfe8f2', 'center', 'italic');
}

function drawSand(ctx, t) {
  ctx.fillStyle = PALETTE.sand;
  ctx.beginPath();
  ctx.moveTo(0, 640);
  ctx.quadraticCurveTo(320, 556, 640, 580);
  ctx.quadraticCurveTo(960, 600, 1280, 566);
  ctx.lineTo(1280, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
  // Shells and pebbles.
  ctx.fillStyle = PALETTE.sandDark;
  const spots = [[120, 600], [300, 620], [560, 612], [760, 626], [920, 616], [1200, 612]];
  for (const [x, y] of spots) ellipse(ctx, x, y, 12, 5);
  ctx.fillStyle = '#f7e3c8';
  ellipse(ctx, 250, 606, 10, 6);
  ellipse(ctx, 880, 596, 9, 5);
}

function drawSeaweed(ctx, t) {
  for (let i = 0; i < 3; i++) {
    const x = 330 + i * 26;
    const sway = Math.sin(t * 0.0012 + i * 1.3) * 12;
    ctx.strokeStyle = i === 1 ? PALETTE.kelp : PALETTE.kelpDark;
    ctx.lineWidth = 10 - i;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 640);
    ctx.quadraticCurveTo(x + sway, 592, x + sway * 1.6, 520 - i * 8);
    ctx.stroke();
  }
}

function drawAnchor(ctx) {
  ctx.strokeStyle = '#5d6b73';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(845, 510);
  ctx.lineTo(845, 600);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(845, 518, 12, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(815, 532);
  ctx.lineTo(875, 532);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(815, 580);
  ctx.quadraticCurveTo(815, 608, 845, 608);
  ctx.quadraticCurveTo(875, 608, 875, 580);
  ctx.stroke();
}

function drawMailboxBase(ctx, x, y, body, roof, delivered, label) {
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(x + 28, y + 96, 10, 34);
  ctx.fillStyle = body;
  roundRect(ctx, x, y + 20, 66, 76, 10);
  ctx.fill();
  ctx.fillStyle = roof;
  ctx.beginPath();
  ctx.moveTo(x - 6, y + 26);
  ctx.quadraticCurveTo(x + 33, y - 18, x + 72, y + 26);
  ctx.closePath();
  ctx.fill();
  // Slot.
  ctx.fillStyle = '#12303f';
  ctx.fillRect(x + 16, y + 44, 34, 7);
  // Flag: up once a letter is delivered.
  ctx.strokeStyle = '#e8e8e8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 62, y + 2);
  ctx.lineTo(x + 62, y - 26);
  ctx.stroke();
  ctx.fillStyle = delivered ? '#ffd76a' : '#9fb3bd';
  ctx.beginPath();
  ctx.moveTo(x + 62, y - 26);
  ctx.lineTo(x + 84, y - 19);
  ctx.lineTo(x + 62, y - 12);
  ctx.closePath();
  ctx.fill();
  text(ctx, label, x + 33, y + 146, 13, '#12303f', 'center', 'bold');
}

function drawCoralBox(ctx, state, t) {
  drawMailboxBase(ctx, 28, 460, PALETTE.coral, PALETTE.coralDark, state.delivered.coralBox, 'Coral box');
  // Coral branches growing out of the box.
  ctx.strokeStyle = PALETTE.coral;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(100, 460);
  ctx.quadraticCurveTo(120, 424, 108, 398);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(100, 460);
  ctx.quadraticCurveTo(80, 428, 88, 402);
  ctx.stroke();
  if (state.delivered.coralBox) {
    ctx.save();
    ctx.globalAlpha = 0.5 + Math.sin(t * 0.005) * 0.25;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 3;
    roundRect(ctx, 22, 454, 78, 108, 12);
    ctx.stroke();
    ctx.restore();
  }
}

function drawKelpBox(ctx, state, t) {
  drawMailboxBase(ctx, 1140, 460, PALETTE.kelp, PALETTE.kelpDark, state.delivered.kelpBox, 'Kelp box');
  for (let i = 0; i < 3; i++) {
    const x = 1215 + i * 12;
    const sway = Math.sin(t * 0.0012 + i) * 8;
    ctx.strokeStyle = PALETTE.kelpDark;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, 480);
    ctx.quadraticCurveTo(x + sway, 444, x + sway * 1.5, 414);
    ctx.stroke();
  }
  if (state.delivered.kelpBox) {
    ctx.save();
    ctx.globalAlpha = 0.5 + Math.sin(t * 0.005) * 0.25;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 3;
    roundRect(ctx, 1134, 454, 78, 108, 12);
    ctx.stroke();
    ctx.restore();
  }
}

function drawOyster(ctx, state, t) {
  const x = 1050, y = 585;
  ctx.fillStyle = '#8d7fa8';
  ellipse(ctx, x, y + 22, 58, 18);
  // Lower shell.
  ctx.fillStyle = '#a89cc0';
  ctx.beginPath();
  ctx.moveTo(x - 54, y + 14);
  ctx.quadraticCurveTo(x, y + 52, x + 54, y + 14);
  ctx.quadraticCurveTo(x, y + 30, x - 54, y + 14);
  ctx.closePath();
  ctx.fill();
  if (state.oysterOpen) {
    // Upper shell, lifted open.
    ctx.fillStyle = '#c9bce0';
    ctx.beginPath();
    ctx.moveTo(x - 54, y + 10);
    ctx.quadraticCurveTo(x, y - 52, x + 54, y + 10);
    ctx.quadraticCurveTo(x, y - 6, x - 54, y + 10);
    ctx.closePath();
    ctx.fill();
    if (state.hasPearl) {
      ctx.fillStyle = '#e8ddf7';
      ellipse(ctx, x, y + 8, 26, 12);
    } else {
      // The pearl, glowing, waiting to be taken.
      ctx.save();
      ctx.globalAlpha = 0.6 + Math.sin(t * 0.005) * 0.3;
      ctx.fillStyle = '#ffffff';
      circle(ctx, x, y + 2, 20);
      ctx.restore();
      ctx.fillStyle = PALETTE.pearl;
      circle(ctx, x, y + 2, 14);
      ctx.fillStyle = '#ffffff';
      circle(ctx, x - 4, y - 3, 4);
    }
  } else {
    // Shut tight.
    ctx.fillStyle = '#8d7fa8';
    ctx.beginPath();
    ctx.moveTo(x - 54, y + 14);
    ctx.quadraticCurveTo(x, y - 22, x + 54, y + 14);
    ctx.quadraticCurveTo(x, y + 26, x - 54, y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#6e6390';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 18, y + 12);
      ctx.quadraticCurveTo(x + i * 18, y - 8, x + i * 14, y - 16);
      ctx.stroke();
    }
  }
  text(ctx, 'the oyster', x, y + 52, 13, '#12303f', 'center', 'italic');
}

function drawCrab(ctx, state, t) {
  const x = 430, y = 585;
  const bob = Math.sin(t * 0.002) * 2;
  // Legs.
  ctx.strokeStyle = '#c65a3a';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    if (i === 0) continue;
    ctx.beginPath();
    ctx.moveTo(x + i * 14, y + 6 + bob);
    ctx.lineTo(x + i * 24, y + 22);
    ctx.stroke();
  }
  // Body.
  ctx.fillStyle = '#e0704a';
  ellipse(ctx, x, y + bob, 42, 26);
  ctx.fillStyle = '#f0926e';
  ellipse(ctx, x, y - 6 + bob, 30, 16);
  // Claws.
  ctx.fillStyle = '#e0704a';
  circle(ctx, x - 48, y - 6 + bob, 13);
  circle(ctx, x + 48, y - 6 + bob, 13);
  ctx.fillStyle = '#f7e3c8';
  ctx.beginPath();
  ctx.moveTo(x - 48, y - 16 + bob);
  ctx.lineTo(x - 38, y - 6 + bob);
  ctx.lineTo(x - 48, y + 2 + bob);
  ctx.closePath();
  ctx.fill();
  // Eyes on stalks.
  ctx.strokeStyle = '#c65a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 20 + bob);
  ctx.lineTo(x - 14, y - 34 + bob);
  ctx.moveTo(x + 12, y - 20 + bob);
  ctx.lineTo(x + 14, y - 34 + bob);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  circle(ctx, x - 14, y - 36 + bob, 7);
  circle(ctx, x + 14, y - 36 + bob, 7);
  ctx.fillStyle = '#12303f';
  circle(ctx, x - 14, y - 36 + bob, 3);
  circle(ctx, x + 14, y - 36 + bob, 3);
  // His little shell-house, with a pearl-shaped hole when the trade is done.
  ctx.fillStyle = '#b98f5e';
  ctx.beginPath();
  ctx.arc(x + 58, y + 18, 16, Math.PI, 0);
  ctx.fill();
  if (state.crabFed) {
    ctx.fillStyle = PALETTE.pearl;
    circle(ctx, x + 58, y + 10, 7);
  }
  text(ctx, 'Barnaby the crab', x, y + 52, 13, '#12303f', 'center', 'italic');
  if (state.hasPearl && !state.crabFed) {
    ctx.save();
    ctx.globalAlpha = 0.6 + Math.sin(t * 0.005) * 0.3;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 62, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCounter(ctx, state, t) {
  // The post office counter: wood, brass trim, and everything on it.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(110, 470, 1060, 84);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(110, 466, 1060, 14);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(110, 466, 1060, 5);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(110, 546, 1060, 8);
  // Planks.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(110 + i * 176, 480);
    ctx.lineTo(110 + i * 176, 546);
    ctx.stroke();
  }
  // The mail sack, slumped on the counter.
  ctx.fillStyle = '#a8895a';
  ctx.beginPath();
  ctx.moveTo(310, 470);
  ctx.quadraticCurveTo(300, 414, 350, 406);
  ctx.quadraticCurveTo(410, 398, 430, 432);
  ctx.quadraticCurveTo(448, 452, 438, 470);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#7a6238';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(330, 419);
  ctx.quadraticCurveTo(375, 409, 415, 424);
  ctx.stroke();
  ctx.fillStyle = '#fdf3d8';
  ctx.fillRect(348, 430, 44, 30);
  ctx.fillStyle = '#12303f';
  text(ctx, 'MAIL', 370, 446, 13, '#12303f', 'center', 'bold');
  if (!state.hasLetters) {
    ctx.save();
    ctx.globalAlpha = 0.5 + Math.sin(t * 0.004) * 0.25;
    ctx.strokeStyle = '#ffd76a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(370, 438, 52, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }
  // The stamp drawer, middle of the counter.
  const dx = 560, dy = 490;
  ctx.fillStyle = state.drawerOpen ? PALETTE.woodLight : PALETTE.woodDark;
  roundRect(ctx, dx, dy, 160, 60, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  roundRect(ctx, dx, dy, 160, 60, 8);
  ctx.stroke();
  if (state.drawerOpen && !state.hasStamp) {
    ctx.fillStyle = '#2b1a0c';
    ctx.fillRect(dx + 12, dy + 10, 136, 40);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(dx + 52, dy + 18);
    ctx.lineTo(dx + 108, dy + 18);
    ctx.lineTo(dx + 108, dy + 44);
    ctx.lineTo(dx + 52, dy + 44);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    circle(ctx, dx + 80, dy + 14, 10);
  } else {
    ctx.fillStyle = PALETTE.brass;
    circle(ctx, dx + 80, dy + 26, 9);
    ctx.fillStyle = '#12303f';
    circle(ctx, dx + 80, dy + 26, 3);
    text(ctx, 'STAMPS', dx + 80, dy + 48, 11, '#e8b64c', 'center', 'bold');
  }
  // Inkwell and a spare quill on the right end.
  ctx.fillStyle = '#1d2b38';
  ellipse(ctx, 1120, 460, 16, 10);
  ctx.fillStyle = '#3a5a70';
  ellipse(ctx, 1120, 456, 10, 5);
  ctx.strokeStyle = '#fdf3d8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(1150, 468);
  ctx.quadraticCurveTo(1170, 434, 1160, 414);
  ctx.stroke();
}

function drawNara(ctx, t) {
  const x = 170, y = 480;
  const bob = Math.sin(t * 0.0016) * 2;
  // Legs and flippers.
  ctx.fillStyle = '#2e6b8a';
  ctx.fillRect(x - 18, y + 62, 14, 46);
  ctx.fillRect(x + 6, y + 62, 14, 46);
  ctx.fillStyle = '#f2a541';
  ellipse(ctx, x - 12, y + 112, 16, 7);
  ellipse(ctx, x + 14, y + 112, 16, 7);
  // Diving suit body.
  ctx.fillStyle = PALETTE.naraSuit;
  roundRect(ctx, x - 30, y - 6, 60, 74, 18);
  ctx.fill();
  ctx.fillStyle = '#d98a1f';
  ctx.fillRect(x - 30, y + 34, 60, 8);
  // Satchel with the letters, once taken.
  ctx.fillStyle = '#7a5230';
  roundRect(ctx, x + 22, y + 18, 30, 36, 6);
  ctx.fill();
  ctx.fillStyle = '#fdf3d8';
  ctx.fillRect(x + 26, y + 8, 22, 14);
  // Arms: one waving gently.
  ctx.strokeStyle = PALETTE.naraSuit;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 28, y + 8);
  ctx.lineTo(x - 48, y + 34);
  ctx.stroke();
  const wave = Math.sin(t * 0.003) * 10;
  ctx.beginPath();
  ctx.moveTo(x + 28, y + 8);
  ctx.lineTo(x + 50, y - 18 + wave);
  ctx.stroke();
  // Helmet: glass dome with a face inside.
  ctx.fillStyle = PALETTE.naraHelmet;
  circle(ctx, x, y - 34, 34);
  ctx.fillStyle = '#9fc8dc';
  circle(ctx, x, y - 34, 28);
  ctx.fillStyle = '#f2c9a0';
  circle(ctx, x, y - 32, 20);
  ctx.fillStyle = '#12303f';
  circle(ctx, x - 7, y - 36, 2.5);
  circle(ctx, x + 7, y - 36, 2.5);
  ctx.strokeStyle = '#12303f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 28, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Hair tuft and helmet ring.
  ctx.fillStyle = '#5d3c1e';
  ctx.beginPath();
  ctx.arc(x, y - 52, 12, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y - 34, 34, 0, TAU);
  ctx.stroke();
  // Air hose curling down to the tank.
  ctx.strokeStyle = '#3a5a70';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 20);
  ctx.quadraticCurveTo(x + 52, y + 10, x + 40, y + 44);
  ctx.stroke();
  text(ctx, 'Nara', x, y + 138, 15, '#12303f', 'center', 'bold');
}

function drawOcto(ctx, state, t) {
  const x = 985, y = 360;
  const sway = Math.sin(t * 0.0012) * 4;
  // Tentacles curling over the counter.
  ctx.strokeStyle = PALETTE.octo;
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(x + i * 26, y + 60);
    ctx.quadraticCurveTo(x + i * 34 + sway, y + 100, x + i * 40 + sway * 2, y + 128);
    ctx.stroke();
  }
  // Body: a big friendly dome.
  ctx.fillStyle = PALETTE.octo;
  ctx.beginPath();
  ctx.moveTo(x - 72, y + 62);
  ctx.quadraticCurveTo(x - 78, y - 60, x, y - 72);
  ctx.quadraticCurveTo(x + 78, y - 60, x + 72, y + 62);
  ctx.quadraticCurveTo(x, y + 84, x - 72, y + 62);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a583e0';
  ellipse(ctx, x, y + 30, 52, 34);
  // Spots.
  ctx.fillStyle = PALETTE.octoDark;
  circle(ctx, x - 40, y - 30, 7);
  circle(ctx, x + 38, y - 44, 6);
  circle(ctx, x + 52, y + 6, 5);
  // Eyes.
  ctx.fillStyle = '#ffffff';
  circle(ctx, x - 26, y - 28, 15);
  circle(ctx, x + 26, y - 28, 15);
  ctx.fillStyle = '#12303f';
  circle(ctx, x - 24, y - 26, 6);
  circle(ctx, x + 28, y - 26, 6);
  // Smile.
  ctx.strokeStyle = '#12303f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y - 2, 20, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Postmaster's cap.
  ctx.fillStyle = '#1d2b38';
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 58);
  ctx.quadraticCurveTo(x, y - 96, x + 52, y - 58);
  ctx.lineTo(x + 52, y - 48);
  ctx.lineTo(x - 52, y - 48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(x - 52, y - 52, 104, 6);
  ctx.fillStyle = PALETTE.brass;
  circle(ctx, x, y - 66, 8);
  // Two arms holding a letter, once the letters are stamped.
  if (state.lettersStamped) {
    ctx.fillStyle = '#fdf3d8';
    ctx.save();
    ctx.translate(x - 92, y + 40);
    ctx.rotate(-0.3);
    ctx.fillRect(-16, -22, 32, 44);
    ctx.restore();
  }
  text(ctx, 'Octo the postmaster', x, y + 158, 15, '#fdf3d8', 'center', 'bold');
}

function drawBubbles(ctx, t) {
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.strokeStyle = '#cfe8f2';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 14; i++) {
    const speed = 0.03 + (i % 4) * 0.012;
    const cycle = ((t * speed + i * 97) % 700) / 700;
    const bx = 60 + ((i * 89) % 1160) + Math.sin(t * 0.001 + i) * 8;
    const by = 640 - cycle * 620;
    const r = 3 + (i % 3) * 2.5;
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, TAU);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHoverGlow(ctx, input, t) {
  if (!input.hover) return;
  const h = input.hover;
  ctx.save();
  ctx.globalAlpha = 0.45 + Math.sin(t * 0.005) * 0.15;
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 3;
  if (h.shape === 'circle') {
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.r + 4, 0, TAU);
    ctx.stroke();
  } else {
    roundRect(ctx, h.x - 4, h.y - 4, h.w + 8, h.h + 8, 10);
    ctx.stroke();
  }
  ctx.restore();
}

function drawObjective(ctx, state) {
  ctx.fillStyle = 'rgba(13, 47, 69, 0.85)';
  roundRect(ctx, 16, 12, 580, 34, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  roundRect(ctx, 16, 12, 580, 34, 8);
  ctx.stroke();
  text(ctx, '✦ ' + objectiveLine(state), 30, 30, 15, '#fdf3d8');
  // Delivery counter, top right.
  ctx.fillStyle = 'rgba(13, 47, 69, 0.85)';
  roundRect(ctx, 1080, 12, 184, 34, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  roundRect(ctx, 1080, 12, 184, 34, 8);
  ctx.stroke();
  text(ctx, `Letters: ${deliveredCount(state)} / 3`, 1172, 30, 16, '#ffd76a', 'center', 'bold');
}

function drawDialogue(ctx, dialogue) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 16, 648, 1248, 80, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, 16, 648, 1248, 80, 10);
  ctx.stroke();
  if (dialogue.line) {
    text(ctx, dialogue.speaker, 36, 672, 16, '#ffd76a', 'left', 'bold');
    wrapText(ctx, dialogue.line, 36, 692, 1180, 17, '#fdf3d8', 22);
    text(ctx, 'click to continue', 1244, 672, 12, '#7fb3cc', 'right', 'italic');
  } else {
    text(ctx, 'The Sunken Post Office', 36, 672, 16, '#ffd76a', 'left', 'bold');
    text(ctx, 'Click what glows — Octo, the mail sack, the conch, the oyster, Barnaby, the drawer, the mailboxes. Keys 1–4 use items, R restarts, M mutes.', 36, 700, 15, '#bcd8e6');
  }
}

function drawInventory(ctx, inventory, input) {
  text(ctx, 'Satchel', 24, 768, 13, '#7fb3cc', 'left', 'bold');
  for (let i = 0; i < INVENTORY.slots; i++) {
    const x = INVENTORY.x + 90 + i * (INVENTORY.slot + INVENTORY.gap);
    const y = INVENTORY.y;
    const itemId = inventory.items[i];
    const selected = inventory.selected && itemId === inventory.selected;
    const hovered = input.hoverItem === i;
    ctx.fillStyle = selected ? '#2e7ea6' : hovered ? '#1d4a63' : PALETTE.panel;
    roundRect(ctx, x, y, INVENTORY.slot, INVENTORY.slot, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd76a' : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, y, INVENTORY.slot, INVENTORY.slot, 8);
    ctx.stroke();
    if (itemId) {
      drawItemIcon(ctx, itemId, x + INVENTORY.slot / 2, y + 22);
      text(ctx, itemShort(itemId), x + INVENTORY.slot / 2, y + 46, 11, '#fdf3d8', 'center', 'bold');
    } else {
      text(ctx, `${i + 1}`, x + INVENTORY.slot / 2, y + INVENTORY.slot / 2, 13, '#4a7a92', 'center');
    }
  }
  text(ctx, 'click an item to use it · Esc puts it away', 560, 768, 13, '#7fb3cc');
}

function drawItemIcon(ctx, itemId, x, y) {
  ctx.save();
  if (itemId === 'letters') {
    ctx.fillStyle = '#fdf3d8';
    ctx.fillRect(x - 14, y - 10, 28, 20);
    ctx.strokeStyle = '#c65a3a';
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 14, y - 10, 28, 20);
    ctx.beginPath();
    ctx.moveTo(x - 14, y - 10);
    ctx.lineTo(x, y + 2);
    ctx.lineTo(x + 14, y - 10);
    ctx.stroke();
  } else if (itemId === 'pearl') {
    ctx.fillStyle = PALETTE.pearl;
    circle(ctx, x, y, 12);
    ctx.fillStyle = '#ffffff';
    circle(ctx, x - 4, y - 4, 3);
  } else if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    circle(ctx, x - 8, y, 8);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 16, y);
    ctx.moveTo(x + 11, y);
    ctx.lineTo(x + 11, y + 7);
    ctx.moveTo(x + 16, y);
    ctx.lineTo(x + 16, y + 7);
    ctx.stroke();
  } else if (itemId === 'stamp') {
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x - 10, y - 12, 20, 12);
    ctx.fillRect(x - 13, y, 26, 6);
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x - 13, y + 6, 26, 6);
  }
  ctx.restore();
}

function drawCursorLabel(ctx, input) {
  if (!input.hover) return;
  const { x, y } = input.mouse;
  ctx.font = 'bold 14px Georgia, serif';
  const w = ctx.measureText(input.hover.label).width + 20;
  const lx = Math.min(Math.max(8, x + 18), VIEW.width - w - 8);
  const ly = Math.min(Math.max(56, y - 34), 620);
  ctx.fillStyle = 'rgba(13, 47, 69, 0.92)';
  roundRect(ctx, lx, ly, w, 26, 6);
  ctx.fill();
  ctx.strokeStyle = '#ffd76a';
  ctx.lineWidth = 1.5;
  roundRect(ctx, lx, ly, w, 26, 6);
  ctx.stroke();
  text(ctx, input.hover.label, lx + 10, ly + 14, 14, '#ffd76a', 'left', 'bold');
}

function drawWinBanner(ctx, state, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(6, 32, 48, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, 640);
  ctx.fillStyle = '#fdf3d8';
  roundRect(ctx, 340, 190, 600, 260, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  roundRect(ctx, 340, 190, 600, 260, 16);
  ctx.stroke();
  const seconds = Math.max(1, Math.round((Date.now() - state.startedAt) / 1000));
  text(ctx, '✦ All letters delivered! ✦', 640, 240, 30, '#0b4f6c', 'center', 'bold');
  text(ctx, 'The tide bell rings, the reef cheers,', 640, 292, 19, '#12303f', 'center');
  text(ctx, 'and the Sunken Post Office closes its finest day.', 640, 320, 19, '#12303f', 'center');
  text(ctx, `Finished in ${seconds} seconds · ${state.moves} clicks`, 640, 366, 17, '#6b3fb0', 'center', 'bold');
  text(ctx, 'Press R to play again', 640, 414, 15, '#7a5230', 'center', 'italic');
  ctx.restore();
}
