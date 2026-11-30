// A tiny seeded random number generator (mulberry32) so the same seed always
// gives the same session: the same moth, the same glowing petal, the same frame.
export function makeRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random angle in [0, 2π). */
export function randomAngle(rng) {
  return rng() * Math.PI * 2;
}

/** Pick a petal index different from `avoid`, uniformly. */
export function otherPetal(rng, count, avoid) {
  let pick = Math.floor(rng() * count);
  if (pick === avoid) pick = (pick + 1) % count;
  return pick;
}
