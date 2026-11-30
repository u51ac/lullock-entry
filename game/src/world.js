// Lullock's world: one slow ring, one drifting moth, six petals to rest.
// Phases: 'title' -> 'play' -> 'breath' -> 'done'. There is no score, no timer
// and no fail state: the moth simply keeps drifting until the player rests it.
import {
  BREATH_COUNT,
  BREATH_IN_SECONDS,
  BREATH_OUT_SECONDS,
  DIM_MAX,
  DIM_PER_REST,
  DIM_START,
  MOTH_SPEED,
  PETALS,
  REST_ARC,
} from './config.js';
import { otherPetal, randomAngle } from './random.js';

export const PHASE_TITLE = 'title';
export const PHASE_PLAY = 'play';
export const PHASE_BREATH = 'breath';
export const PHASE_DONE = 'done';

/** A fresh session. `seed` fixes the moth and the first glowing petal. */
export function createWorld(seed) {
  return {
    seed,
    phase: PHASE_TITLE,
    time: 0,
    // The ring's rotation (radians). Dragging and arrow keys turn it.
    ringAngle: 0,
    // The moth drifts around the ring at its own slow pace.
    mothAngleValue: 0,
    // Which petal glows (the one the moth wants), and which petals already rest.
    glowPetal: 0,
    rested: new Array(PETALS).fill(false),
    rests: 0,
    // 0 = soft dusk, DIM_MAX = near night. Rises one step per rest.
    dim: DIM_START,
    // The breathing cue's clock (seconds into the cue) and breath number.
    breathTime: 0,
    breathNumber: 0,
    // True for one step right after a rest, so the chime plays once.
    justRested: false,
  };
}

/** Put a fresh world at its opening: title screen, moth placed, first petal glowing. */
export function resetWorld(world, rng) {
  world.phase = PHASE_TITLE;
  world.time = 0;
  world.ringAngle = 0;
  world.mothAngleValue = randomAngle(rng);
  world.glowPetal = Math.floor(rng() * PETALS);
  world.rested = new Array(PETALS).fill(false);
  world.rests = 0;
  world.dim = DIM_START;
  world.breathTime = 0;
  world.breathNumber = 0;
  world.justRested = false;
}

/** The angle (radians) of a petal around the ring, given the ring's rotation. */
export function petalAngle(world, index) {
  return world.ringAngle + (index / PETALS) * Math.PI * 2;
}

/** Smallest absolute difference between two angles, in [0, π]. */
export function angleGap(a, b) {
  let gap = (a - b) % (Math.PI * 2);
  if (gap > Math.PI) gap -= Math.PI * 2;
  if (gap < -Math.PI) gap += Math.PI * 2;
  return Math.abs(gap);
}

/** How much of the session is done, 0 to 1, for the dimming and the quieting. */
export function progress(world) {
  return world.rests / PETALS;
}

/** The master volume now: it fades from VOLUME_START toward VOLUME_END. */
export function volumeNow(world, volumeStart, volumeEnd) {
  return volumeStart + (volumeEnd - volumeStart) * progress(world);
}

/**
 * Advance the world by `dt` seconds. `turn` is the ring's rotation this step
 * (radians, from dragging or arrow keys). Returns true when a rest just happened.
 */
export function stepWorld(world, dt, turn, rng) {
  world.time += dt;
  world.justRested = false;
  if (world.phase === PHASE_DONE) return false;

  if (world.phase === PHASE_BREATH) {
    world.breathTime += dt;
    const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
    world.breathNumber = Math.min(BREATH_COUNT, Math.floor(world.breathTime / cycle) + 1);
    if (world.breathTime >= BREATH_COUNT * cycle) {
      world.phase = PHASE_DONE;
    }
    return false;
  }

  // The moth drifts on, slow and unbothered, in either phase.
  world.mothAngleValue += MOTH_SPEED * dt;
  world.ringAngle += turn;

  if (world.phase !== PHASE_PLAY) return false;

  // Rest when the glowing petal meets the moth: the petal lights and stays lit,
  // the room dims one step, and a new petal glows elsewhere.
  const gap = angleGap(petalAngle(world, world.glowPetal), world.mothAngleValue);
  if (gap <= REST_ARC) {
    world.rested[world.glowPetal] = true;
    world.rests += 1;
    world.dim = Math.min(DIM_MAX, DIM_START + DIM_PER_REST * world.rests);
    world.justRested = true;
    if (world.rests >= PETALS) {
      world.phase = PHASE_BREATH;
      world.breathTime = 0;
      world.breathNumber = 1;
    } else {
      world.glowPetal = otherPetal(rng, PETALS, world.glowPetal);
    }
    return true;
  }
  return false;
}

/** Begin the session from the title screen. */
export function beginSession(world) {
  if (world.phase === PHASE_TITLE) world.phase = PHASE_PLAY;
}

/** Start the session over from the closing screen. */
export function beginAgain(world, rng) {
  resetWorld(world, rng);
}
