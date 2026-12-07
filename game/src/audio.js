// TIDELAMP — sound. WebAudio oscillator blips only, no audio files.
// One job: turn game events into short synth sounds.

let ctx = null;
let muted = false;

function audioCtx() {
  if (ctx === null) {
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

function blip(freq, dur, type, gain) {
  if (muted) return;
  const ac = audioCtx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function playClick() {
  blip(660, 0.07, 'sine', 0.08);
}

export function playTake() {
  blip(520, 0.09, 'triangle', 0.1);
  setTimeout(() => blip(780, 0.1, 'triangle', 0.1), 70);
}

export function playSuccess() {
  blip(523, 0.12, 'sine', 0.1);
  setTimeout(() => blip(659, 0.12, 'sine', 0.1), 110);
  setTimeout(() => blip(784, 0.2, 'sine', 0.12), 220);
}

export function playFail() {
  blip(220, 0.25, 'sawtooth', 0.06);
}

export function playBell() {
  blip(880, 0.4, 'sine', 0.09);
  setTimeout(() => blip(1174, 0.5, 'sine', 0.07), 160);
}
