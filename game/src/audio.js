// SPDX-License-Identifier: 0BSD
// The Sunken Post Office — sounds: every blip and chime is synthesised
// with Web Audio, so the game ships no audio files and makes no requests.

let ctx = null;
let muted = false;

function audioContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

// One short tone: frequency, seconds, shape, and how loud.
function tone(freq, seconds, type = 'sine', gain = 0.12, when = 0) {
  if (muted) return;
  const ac = audioContext();
  if (!ac) return;
  const start = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

// A soft bubble: a quick rising sine, like air escaping upward.
function bubble(when = 0) {
  if (muted) return;
  const ac = audioContext();
  if (!ac) return;
  const start = ac.currentTime + when;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(300, start);
  osc.frequency.exponentialRampToValueAtTime(900, start + 0.18);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
  osc.connect(amp);
  amp.connect(ac.destination);
  osc.start(start);
  osc.stop(start + 0.25);
}

export function sfx(name) {
  if (muted) return;
  switch (name) {
    case 'click':
      tone(660, 0.07, 'triangle', 0.06);
      break;
    case 'talk':
      tone(520, 0.09, 'sine', 0.07);
      tone(780, 0.09, 'sine', 0.05, 0.08);
      break;
    case 'paper':
      tone(300, 0.12, 'triangle', 0.08);
      tone(420, 0.1, 'triangle', 0.06, 0.07);
      break;
    case 'conch':
      tone(196, 0.7, 'sine', 0.12);
      tone(294, 0.7, 'sine', 0.08, 0.05);
      tone(392, 0.5, 'sine', 0.06, 0.1);
      break;
    case 'pearl':
      tone(880, 0.15, 'sine', 0.1);
      tone(1318, 0.25, 'sine', 0.08, 0.1);
      break;
    case 'trade':
      tone(523, 0.12, 'triangle', 0.1);
      tone(659, 0.12, 'triangle', 0.1, 0.1);
      tone(784, 0.2, 'triangle', 0.1, 0.2);
      break;
    case 'unlock':
      tone(440, 0.08, 'square', 0.05);
      tone(660, 0.15, 'square', 0.05, 0.09);
      break;
    case 'locked':
      tone(180, 0.12, 'square', 0.06);
      tone(150, 0.15, 'square', 0.06, 0.1);
      break;
    case 'stamp':
      tone(140, 0.15, 'sine', 0.16);
      tone(90, 0.2, 'sine', 0.14, 0.05);
      break;
    case 'deliver':
      tone(523, 0.12, 'sine', 0.1);
      tone(784, 0.18, 'sine', 0.1, 0.1);
      tone(1046, 0.25, 'sine', 0.09, 0.2);
      break;
    case 'bell':
      tone(1046, 0.9, 'sine', 0.12);
      tone(1568, 0.7, 'sine', 0.07, 0.02);
      tone(2093, 0.5, 'sine', 0.05, 0.04);
      break;
    case 'win':
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.3, 'triangle', 0.1, i * 0.12));
      break;
    default:
      tone(440, 0.07, 'sine', 0.06);
  }
}

// A gentle ambient bubble now and then while the game idles.
export function ambientBubble() {
  bubble();
}
