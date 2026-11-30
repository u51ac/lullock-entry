// Lullock's sound, all synthesized in the browser: a very soft ambient pad that
// fades as the session dims, a gentle chime when a petal rests, and a slow swell
// that follows the closing breaths. Nothing is loud, sudden or startling.
// Audio only starts after the player's first gesture (browser autoplay rules).
import { BREATH_IN_SECONDS, BREATH_OUT_SECONDS } from './config.js';

export function createAudio() {
  return {
    context: null,
    master: null,
    padOscillators: [],
    padGain: null,
    muted: false,
    // The volume the pad is easing toward (set every frame from the dimming).
    targetVolume: 0,
  };
}

/** Build the audio graph on first use (called from a user gesture). */
export function ensureAudio(audio) {
  if (audio.context) {
    if (audio.context.state === 'suspended') audio.context.resume();
    return;
  }
  const Ctx = window.AudioContext ?? window.webkitAudioContext;
  if (!Ctx) return;
  const context = new Ctx();
  audio.context = context;
  audio.master = context.createGain();
  audio.master.gain.value = 0;
  audio.master.connect(context.destination);

  // The pad: two detuned sine voices a fifth apart through a lowpass, plus a
  // slow tremolo so it breathes instead of sitting still.
  audio.padGain = context.createGain();
  audio.padGain.gain.value = 0;
  const lowpass = context.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 420;
  audio.padGain.connect(lowpass);
  lowpass.connect(audio.master);
  for (const frequency of [110, 164.81]) {
    const osc = context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    osc.detune.value = frequency === 110 ? -4 : 3;
    osc.connect(audio.padGain);
    osc.start();
    audio.padOscillators.push(osc);
  }
  const tremolo = context.createOscillator();
  tremolo.type = 'sine';
  tremolo.frequency.value = 0.07;
  const tremoloGain = context.createGain();
  tremoloGain.gain.value = 0.35;
  tremolo.connect(tremoloGain);
  tremoloGain.connect(audio.padGain.gain);
  tremolo.start();
  audio.padOscillators.push(tremolo);
  audio.padGain.gain.value = 0.8;
}

/** Ease the pad toward `volume` (0 to 1); call every frame. */
export function setPadVolume(audio, volume) {
  if (!audio.context || !audio.master) return;
  const target = audio.muted ? 0 : volume;
  const now = audio.context.currentTime;
  audio.master.gain.cancelScheduledValues(now);
  audio.master.gain.setTargetAtTime(target, now, 0.8);
}

/** A soft chime when a petal rests: two sines, a slow decay, never loud. */
export function playChime(audio, volume) {
  if (!audio.context || !audio.master || audio.muted) return;
  const now = audio.context.currentTime;
  const level = Math.max(0.02, volume * 0.9);
  for (const [frequency, gain] of [[523.25, 1], [783.99, 0.45]]) {
    const osc = audio.context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    const noteGain = audio.context.createGain();
    noteGain.gain.setValueAtTime(0, now);
    noteGain.gain.linearRampToValueAtTime(level * gain, now + 0.02);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
    osc.connect(noteGain);
    noteGain.connect(audio.master);
    osc.start(now);
    osc.stop(now + 2.5);
  }
}

/** A gentle swell that follows one breath: in for 4 s, out for 6 s. */
export function playBreathSwell(audio, volume, breathTime) {
  if (!audio.context || !audio.master || audio.muted) return;
  const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
  const inCycle = breathTime % cycle;
  const rising = inCycle < BREATH_IN_SECONDS;
  const fraction = rising ? inCycle / BREATH_IN_SECONDS : 1 - (inCycle - BREATH_IN_SECONDS) / BREATH_OUT_SECONDS;
  const now = audio.context.currentTime;
  const level = Math.max(0.005, volume * (0.35 + 0.65 * fraction));
  audio.master.gain.cancelScheduledValues(now);
  audio.master.gain.setTargetAtTime(level, now, 0.4);
}

/** Mute or unmute everything (the "sound" corner control). */
export function setMuted(audio, muted) {
  audio.muted = muted;
  if (audio.context && audio.master) {
    audio.master.gain.setTargetAtTime(muted ? 0 : 0.05, audio.context.currentTime, 0.2);
  }
}
