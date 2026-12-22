// Free, built-in sound effects made with the Web Audio API (no sound files needed).
// Audio is OFF by default. The player turns it on from the HUD (speaker icon) or Settings.

let ctx = null;
let master = null;
let noiseBuffer = null;
let ambient = null;
let enabled = false;

function ensureContext() {
  if (!ctx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    ctx = new Ctx();
    master = ctx.createGain();
    master.gain.value = 0.5;
    master.connect(ctx.destination);
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.15, delay = 0) {
  const c = ensureContext();
  if (!c) return;
  const osc = c.createOscillator();
  const gain = c.createGain();
  const t = c.currentTime + delay;
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

function noise(dur, freq, vol, delay = 0, filterType = 'bandpass') {
  const c = ensureContext();
  if (!c) return;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = c.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.value = freq;
  filter.Q.value = 1.2;
  const gain = c.createGain();
  const t = c.currentTime + delay;
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start(t, Math.random() * 0.5);
  src.stop(t + dur + 0.02);
}

function startAmbience() {
  const c = ensureContext();
  if (!c || ambient) return;
  const src = c.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 380;
  const gain = c.createGain();
  gain.gain.value = 0.03; // quiet office hum
  src.connect(filter);
  filter.connect(gain);
  gain.connect(master);
  src.start();
  ambient = { src };
}

function stopAmbience() {
  if (ambient) {
    try {
      ambient.src.stop();
    } catch (e) {
      // already stopped
    }
    ambient = null;
  }
}

export function setAudioEnabled(on) {
  enabled = !!on;
  if (enabled) {
    ensureContext();
    startAmbience();
  } else {
    stopAmbience();
  }
}

export function playSound(name) {
  if (!enabled) return;
  switch (name) {
    case 'key':
      noise(0.03, 2500, 0.2);
      break;
    case 'step':
      noise(0.06, 260, 0.1, 0, 'lowpass');
      break;
    case 'click':
      tone(900, 0.04, 'triangle', 0.08);
      break;
    case 'sip':
      noise(0.4, 600, 0.18, 0, 'lowpass');
      break;
    case 'ding':
      tone(880, 0.6, 'sine', 0.15);
      tone(1320, 0.8, 'sine', 0.1, 0.08);
      break;
    case 'success':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.14, i * 0.1));
      break;
    case 'coin':
      tone(1318, 0.15, 'square', 0.05);
      tone(1760, 0.3, 'square', 0.05, 0.12);
      break;
    case 'warn':
      tone(220, 0.3, 'sawtooth', 0.06);
      break;
    default:
      break;
  }
}
