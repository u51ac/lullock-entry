// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed stretch, steered by a gentle
// autopilot that turns the ring toward the glowing petal, so the frame is what
// a short session really looks like and the same seed always gives the same frame.
import { KEY_TURN_SPEED, SHOT_PLAY_SECONDS, SHOT_START_SECONDS } from './config.js';
import { makeRandom } from './random.js';
import { PHASE_BREATH, PHASE_PLAY, angleGap, beginSession, petalAngle, resetWorld, stepWorld } from './world.js';

const STEP = 1 / 60;
/** The autopilot turns the ring at most this fast (radians per second). */
const PILOT_SPEED = 0.5;

/** Signed gap from the glowing petal to the moth, in [-π, π]. */
function signedGap(world) {
  let gap = (world.mothAngleValue - petalAngle(world, world.glowPetal)) % (Math.PI * 2);
  if (gap > Math.PI) gap -= Math.PI * 2;
  if (gap < -Math.PI) gap += Math.PI * 2;
  return gap;
}

/** One autopilot step: turn the ring toward the moth, never faster than PILOT_SPEED. */
function pilotStep(world, dt) {
  const gap = signedGap(world);
  const turn = Math.max(-PILOT_SPEED * dt, Math.min(PILOT_SPEED * dt, gap));
  return turn;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start)
 * and return the phase to draw over it.
 */
export function stageShot(name, world) {
  const rng = makeRandom(world.seed);
  resetWorld(world, rng);
  if (name !== 'play' && name !== 'end') {
    // The title screen, a few seconds in: the moth has drifted a little.
    for (let i = 0; i < SHOT_START_SECONDS / STEP; i += 1) {
      stepWorld(world, STEP, 0, rng);
    }
    return;
  }
  beginSession(world);
  if (name === 'play') {
    // Play forward until three petals rest: the room is dimmed, the moth has
    // settled three times, and the session is halfway through winding down.
    const cap = SHOT_PLAY_SECONDS / STEP;
    for (let i = 0; i < cap && world.rests < 3; i += 1) {
      stepWorld(world, STEP, pilotStep(world, STEP), rng);
    }
    return;
  }
  // The closing breath: play until every petal rests, then two seconds into the
  // first breath, so the circle is half open and the cue reads "breathe in…".
  const cap = 600 / STEP;
  for (let i = 0; i < cap && world.phase !== PHASE_BREATH; i += 1) {
    stepWorld(world, STEP, pilotStep(world, STEP), rng);
  }
  for (let i = 0; i < 2 / STEP; i += 1) {
    stepWorld(world, STEP, 0, rng);
  }
}
