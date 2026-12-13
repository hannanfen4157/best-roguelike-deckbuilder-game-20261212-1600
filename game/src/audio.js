// audio.js — tiny WebAudio synth: every sound is generated, no assets.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

function tone(freq, dur, type, gain, slideTo, delay) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + (delay || 0);
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain || 0.12, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain, filterFreq, delay) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const t0 = ac.currentTime + (delay || 0);
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq || 1200;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain || 0.15, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.07, 'triangle', 0.08, 880); },
  hover() { tone(990, 0.04, 'sine', 0.03); },
  draw() { noiseBurst(0.09, 0.05, 3200); },
  playCard() { noiseBurst(0.12, 0.1, 2200); tone(440, 0.12, 'triangle', 0.07, 660); },
  hit() { noiseBurst(0.16, 0.22, 900); tone(160, 0.18, 'square', 0.08, 70); },
  bigHit() { noiseBurst(0.3, 0.3, 700); tone(110, 0.32, 'sawtooth', 0.12, 45); },
  block() { tone(320, 0.14, 'triangle', 0.12, 240); noiseBurst(0.08, 0.06, 5000); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.1, 110); },
  poison() { tone(520, 0.25, 'sine', 0.08, 180); },
  heal() { tone(523, 0.18, 'sine', 0.09); tone(784, 0.24, 'sine', 0.09, null, 0.1); },
  coin() { tone(1318, 0.09, 'square', 0.05); tone(1760, 0.16, 'square', 0.05, null, 0.07); },
  reward() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.09, null, i * 0.09)); },
  death() { tone(392, 0.3, 'triangle', 0.1, 196); noiseBurst(0.35, 0.12, 600, 0.05); },
  victory() { [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.13)); },
  defeat() { [330, 262, 196, 131].forEach((f, i) => tone(f, 0.45, 'sine', 0.11, null, i * 0.18)); },
  turn() { tone(587, 0.1, 'triangle', 0.06, 740); },
  error() { tone(185, 0.16, 'square', 0.07, 147); },
};
