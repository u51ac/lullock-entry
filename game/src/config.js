// Lullock tuning: one slow rotating puzzle that dims and quiets, then breathes.
// Everything here is a gentle pace on purpose: nothing rushes, flashes or startles.
export const FIELD = { width: 1280, height: 800 };

// The ring: six soft petals around a quiet moon. The player turns the ring so the
// one glowing petal meets the drifting moth. Each rest dims the room one step.
export const PETALS = 6;
export const RING_RADIUS = 235;
export const PETAL_RADIUS = 46;
// How close (radians) the glowing petal must be to the moth to rest.
export const REST_ARC = 0.16;
// The moth drifts around the ring this slowly (radians per second).
export const MOTH_SPEED = 0.10;
// Arrow keys turn the ring at this gentle pace (radians per second).
export const KEY_TURN_SPEED = 0.55;

// The session dims in one step per rest, from a soft dusk to near night.
export const DIM_START = 0.0;
export const DIM_PER_REST = 0.14;
export const DIM_MAX = 0.84;

// The ambient tone starts this quiet and fades with the dimming.
export const VOLUME_START = 0.05;
export const VOLUME_END = 0.008;

// The closing breathing cue: three slow breaths, in for 4 s, out for 6 s.
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_COUNT = 3;

// Screenshot staging: how far into the session each shot plays.
export const SHOT_START_SECONDS = 4;
export const SHOT_PLAY_SECONDS = 55;
