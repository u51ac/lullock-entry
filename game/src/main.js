// Lullock's main loop: one slow ring, one drifting moth, six petals to rest,
// then a short breathing cue. No score, no timer, no fail state.
// Open game/index.html in desktop Chrome; drag the ring or use the arrow keys.
// ?shot=start|play|end&seed=N stages a screenshot scene instead of playing.
import { VOLUME_END, VOLUME_START } from './config.js';
import { createAudio, ensureAudio, playBreathSwell, playChime, setMuted, setPadVolume } from './audio.js';
import { attachInput, createInput, keyTurn, takeTurn } from './input.js';
import { makeRandom } from './random.js';
import { render, ringCentre } from './render.js';
import { stageShot } from './shots.js';
import { PHASE_BREATH, PHASE_DONE, PHASE_PLAY, PHASE_TITLE, beginAgain, beginSession, createWorld, resetWorld, stepWorld, volumeNow } from './world.js';

const canvas = document.getElementById('game');
const context = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed')) || 1;

const world = createWorld(seed);
const rng = makeRandom(seed);
resetWorld(world, rng);
const audio = createAudio();
const input = createInput(canvas);

let lastPhase = world.phase;
let muted = false;

/** The small sound control in the top-right corner. */
function soundRect() {
  return { x: canvas.width - 150, y: 14, width: 136, height: 34 };
}
function inSoundRect(event) {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const box = soundRect();
  return x >= box.x && x <= box.x + box.width && y >= box.y && y <= box.y + box.height;
}

/** Resize the canvas to the window. */
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

/** Announce a phase change or a rest to screen readers, sparingly. */
function announce(text) {
  status.textContent = text;
}

/** What the corner sound control says. */
function soundLabel() {
  return muted ? 'sound: off (M)' : 'sound: on (M)';
}

attachInput(input, () => ringCentre(canvas), () => {
  ensureAudio(audio);
  if (world.phase === PHASE_TITLE) {
    beginSession(world);
    announce('The session has begun. Turn the ring slowly.');
  } else if (world.phase === PHASE_DONE) {
    beginAgain(world, makeRandom(seed));
    announce('A new session has begun.');
  }
});

canvas.addEventListener('pointerdown', (event) => {
  if (inSoundRect(event)) {
    muted = !muted;
    setMuted(audio, muted);
    announce(muted ? 'Sound off.' : 'Sound on.');
  }
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'm' || event.key === 'M') {
    muted = !muted;
    setMuted(audio, muted);
    announce(muted ? 'Sound off.' : 'Sound on.');
  }
});

// A staged screenshot scene: draw it once and stop (no loop, no sound).
if (shotName) {
  resize();
  stageShot(shotName, world);
  render(canvas, context, world);
} else {
  resize();
  window.addEventListener('resize', resize);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const turn = takeTurn(input) + keyTurn(input, dt);
    const rested = stepWorld(world, dt, turn, rng);
    if (rested) {
      playChime(audio, volumeNow(world, VOLUME_START, VOLUME_END));
      announce(`A petal rests. ${world.rests} of 6. The room grows darker.`);
    }
    if (world.phase !== lastPhase) {
      if (world.phase === PHASE_BREATH) announce('The puzzle is done. Breathe in… breathe out…');
      if (world.phase === PHASE_DONE) announce('Good night. The session is over.');
      lastPhase = world.phase;
    }
    if (world.phase === PHASE_BREATH) {
      playBreathSwell(audio, volumeNow(world, VOLUME_START, VOLUME_END), world.breathTime);
    } else {
      setPadVolume(audio, volumeNow(world, VOLUME_START, VOLUME_END));
    }
    render(canvas, context, world);
    // The corner sound control, drawn over the scene.
    const box = soundRect();
    context.fillStyle = 'rgba(20,24,48,0.45)';
    context.beginPath();
    context.roundRect(box.x, box.y, box.width, box.height, 16);
    context.fill();
    context.fillStyle = 'rgba(215,218,240,0.85)';
    context.font = '14px Georgia, serif';
    context.textAlign = 'center';
    context.fillText(soundLabel(), box.x + box.width / 2, box.y + 22);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
