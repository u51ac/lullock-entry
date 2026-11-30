// Lullock's input: drag the ring with mouse or touch, or turn it slowly with
// the arrow keys. Any gesture also unlocks the sound and starts the session.
// Nothing here is fast: the ring follows the hand, never spins away.
import { KEY_TURN_SPEED } from './config.js';

export function createInput(canvas) {
  return {
    canvas,
    // Radians the ring should turn this frame (set by drag or keys, read by main).
    turn: 0,
    // The pointer angle around the ring's centre while dragging, or null.
    dragAngle: null,
    // True once the player has done anything (sound unlock + session start).
    interacted: false,
    keys: { left: false, right: false },
  };
}

/** Angle of a pointer event around a centre point. */
function pointerAngle(event, centre) {
  return Math.atan2(event.clientY - centre.y, event.clientX - centre.x);
}

export function attachInput(input, centre, onGesture) {
  const canvas = input.canvas;
  canvas.addEventListener('pointerdown', (event) => {
    input.interacted = true;
    input.dragAngle = pointerAngle(event, centre());
    canvas.setPointerCapture(event.pointerId);
    onGesture();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (input.dragAngle === null) return;
    const angle = pointerAngle(event, centre());
    let delta = angle - input.dragAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    input.turn += delta;
    input.dragAngle = angle;
  });
  const endDrag = () => {
    input.dragAngle = null;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      input.keys.left = true;
      input.interacted = true;
      onGesture();
      event.preventDefault();
    } else if (event.key === 'ArrowRight') {
      input.keys.right = true;
      input.interacted = true;
      onGesture();
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.key === 'ArrowLeft') input.keys.left = false;
    if (event.key === 'ArrowRight') input.keys.right = false;
  });
}

/** Rotation from held arrow keys this frame (radians); call once per frame. */
export function keyTurn(input, dt) {
  let turn = 0;
  if (input.keys.left) turn -= KEY_TURN_SPEED * dt;
  if (input.keys.right) turn += KEY_TURN_SPEED * dt;
  return turn;
}

/** Take and clear the drag rotation accumulated since the last frame. */
export function takeTurn(input) {
  const turn = input.turn;
  input.turn = 0;
  return turn;
}
