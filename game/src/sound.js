// sound.js — one clear job: the game's sounds, made with the Web Audio API.
// No audio files, no network: every blip is an oscillator the browser synthesises.
// Sounds start only after the player's first gesture, as browsers require.

let audio = null;
let enabled = true;

/** True when sound is on. */
export function soundOn() {
  return enabled;
}

/** Flip sound on or off. Returns the new state. */
export function toggleSound() {
  enabled = !enabled;
  return enabled;
}

function context() {
  if (audio === null) {
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return null;
    audio = new Ctor();
  }
  if (audio.state === "suspended") void audio.resume();
  return audio;
}

/** Play one short tone: frequency in Hz, length in seconds, kind of wave. */
function tone(freq, seconds, kind, when = 0) {
  if (!enabled) return;
  const ctx = context();
  if (ctx === null) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = kind;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.12, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.02);
}

/** The click of tracing one more tile. */
export function playSelect() {
  tone(620, 0.07, "sine");
}

/** The chime of a word accepted. */
export function playAccept() {
  tone(523, 0.12, "triangle");
  tone(784, 0.18, "triangle", 0.09);
}

/** The low buzz of a word refused. */
export function playReject() {
  tone(160, 0.16, "sawtooth");
}

/** The tick of the last ten seconds. */
export function playTick() {
  tone(880, 0.05, "square");
}

/** The little fanfare when time runs out. */
export function playEnd() {
  tone(392, 0.14, "triangle");
  tone(523, 0.14, "triangle", 0.12);
  tone(659, 0.24, "triangle", 0.24);
}
