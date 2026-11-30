// Lullock's look: soft dusk colours, a quiet moon dial, one drifting moth.
// The whole scene is drawn on one canvas; as the session rests its petals, a
// night veil deepens over everything, and the palette stays readable as it
// darkens. Every screen is calm, low-contrast, and readable at a glance.
import { BREATH_IN_SECONDS, BREATH_OUT_SECONDS, FIELD, PETALS, PETAL_RADIUS, RING_RADIUS } from './config.js';
import { PHASE_BREATH, PHASE_DONE, PHASE_PLAY, PHASE_TITLE, angleGap, petalAngle } from './world.js';

// Dusk at the start, near night at the end: the veil deepens with the dimming.
function skyTop(dim) {
  const from = [38, 48, 84];
  const to = [10, 13, 30];
  return mixColor(from, to, dim);
}
function skyBottom(dim) {
  const from = [74, 74, 110];
  const to = [16, 20, 44];
  return mixColor(from, to, dim);
}
function mixColor(from, to, t) {
  return `rgb(${from.map((v, i) => Math.round(v + (to[i] - v) * t)).join(',')})`;
}
function rgba(rgb, alpha) {
  return `rgba(${rgb},${alpha})`;
}

/** The ring's centre on the canvas (the canvas fills the window). */
export function ringCentre(canvas) {
  return { x: canvas.width / 2, y: canvas.height / 2 + 10 };
}

/** Draw the whole scene for the world's current phase. */
export function render(canvas, context, world) {
  const { width, height } = canvas;
  const dim = world.dim;

  // Sky: a soft vertical gradient that deepens as the session dims.
  const sky = context.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, skyTop(dim));
  sky.addColorStop(1, skyBottom(dim));
  context.fillStyle = sky;
  context.fillRect(0, 0, width, height);

  // A few faint stars that only come out as the night deepens.
  drawStars(context, width, height, dim);

  if (world.phase === PHASE_BREATH || world.phase === PHASE_DONE) {
    drawBreath(context, width, height, world);
    return;
  }

  drawDial(context, world, ringCentre(canvas));
  drawTitle(context, width, height, world);
  drawHint(context, width, height, world);
}

/** Faint stars, fading in as the room darkens. */
function drawStars(context, width, height, dim) {
  const stars = [
    [0.12, 0.18, 2.2], [0.28, 0.08, 1.6], [0.45, 0.14, 2.0], [0.62, 0.07, 1.4],
    [0.78, 0.16, 2.1], [0.88, 0.08, 1.5], [0.08, 0.42, 1.5], [0.92, 0.38, 1.8],
    [0.2, 0.72, 1.6], [0.82, 0.7, 1.9], [0.55, 0.85, 1.5], [0.36, 0.86, 1.7],
  ];
  const alpha = 0.12 + dim * 0.55;
  context.fillStyle = rgba('235,238,255', alpha);
  for (const [fx, fy, r] of stars) {
    context.beginPath();
    context.arc(fx * width, fy * height, r, 0, Math.PI * 2);
    context.fill();
  }
}

/** The moon dial: a quiet ring, six soft petals, one glowing, one drifting moth. */
function drawDial(context, world, centre) {
  const dim = world.dim;
  const soft = 1 - dim * 0.55;

  // The moon at the centre.
  const moon = context.createRadialGradient(centre.x, centre.y, 4, centre.x, centre.y, 74);
  moon.addColorStop(0, rgba('250,246,224', 0.95 * soft + 0.05));
  moon.addColorStop(1, rgba('214,205,170', 0.0));
  context.fillStyle = moon;
  context.beginPath();
  context.arc(centre.x, centre.y, 74, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = rgba('246,240,214', 0.9 * soft + 0.1);
  context.beginPath();
  context.arc(centre.x, centre.y, 46, 0, Math.PI * 2);
  context.fill();

  // The ring itself.
  context.strokeStyle = rgba('200,205,235', 0.35 * soft + 0.05);
  context.lineWidth = 2;
  context.beginPath();
  context.arc(centre.x, centre.y, RING_RADIUS, 0, Math.PI * 2);
  context.stroke();

  // The petals: rested ones stay softly lit, the glowing one pulses gently.
  for (let i = 0; i < PETALS; i += 1) {
    const angle = petalAngle(world, i);
    const x = centre.x + Math.cos(angle) * RING_RADIUS;
    const y = centre.y + Math.sin(angle) * RING_RADIUS;
    const isGlow = i === world.glowPetal && world.phase === PHASE_PLAY;
    const isRested = world.rested[i];
    const pulse = isGlow ? 0.75 + 0.25 * Math.sin(world.time * 1.2) : 1;
    if (isRested) {
      context.fillStyle = rgba('255,214,140', (0.85 * soft + 0.15) * pulse);
    } else if (isGlow) {
      context.fillStyle = rgba('255,224,150', (0.9 * soft + 0.1) * pulse);
    } else {
      context.fillStyle = rgba('148,158,205', 0.4 * soft + 0.08);
    }
    context.beginPath();
    context.arc(x, y, PETAL_RADIUS * (isGlow ? 1.08 : 1), 0, Math.PI * 2);
    context.fill();
    // A soft halo on the glowing petal so it is easy to find.
    if (isGlow) {
      context.strokeStyle = rgba('255,228,160', 0.5 * soft * pulse);
      context.lineWidth = 3;
      context.beginPath();
      context.arc(x, y, PETAL_RADIUS + 10, 0, Math.PI * 2);
      context.stroke();
    }
  }

  // The moth: a small warm light drifting around the ring, with two soft wings.
  const mothAngle = world.mothAngleValue;
  const mothX = centre.x + Math.cos(mothAngle) * RING_RADIUS;
  const mothY = centre.y + Math.sin(mothAngle) * RING_RADIUS;
  const flutter = Math.sin(world.time * 2.4) * 0.25;
  context.fillStyle = rgba('255,236,180', 0.95 * soft + 0.05);
  context.beginPath();
  context.ellipse(mothX, mothY, 13, 8 + flutter * 4, mothAngle + Math.PI / 2, 0, Math.PI * 2);
  context.fill();
  context.beginPath();
  context.arc(mothX, mothY, 5, 0, Math.PI * 2);
  context.fill();
  // A faint thread from the moth to the glowing petal, so the goal is readable.
  if (world.phase === PHASE_PLAY) {
    const glow = petalAngle(world, world.glowPetal);
    const gap = angleGap(glow, mothAngle);
    const threadAlpha = Math.max(0, 0.28 - gap * 0.12) * soft;
    if (threadAlpha > 0.02) {
      const gx = centre.x + Math.cos(glow) * RING_RADIUS;
      const gy = centre.y + Math.sin(glow) * RING_RADIUS;
      context.strokeStyle = rgba('255,228,160', threadAlpha);
      context.lineWidth = 2;
      context.setLineDash([6, 8]);
      context.beginPath();
      context.moveTo(mothX, mothY);
      context.lineTo(gx, gy);
      context.stroke();
      context.setLineDash([]);
    }
  }
}

/** Title and the session's quiet words, fading as the room dims. */
function drawTitle(context, width, height, world) {
  const dim = world.dim;
  const alpha = Math.max(0.25, 1 - dim * 0.85);
  context.textAlign = 'center';
  if (world.phase === PHASE_TITLE) {
    context.fillStyle = rgba('240,238,255', 0.95);
    context.font = '300 64px Georgia, serif';
    context.fillText('Lullock', width / 2, 108);
    context.fillStyle = rgba('205,208,235', 0.85);
    context.font = 'italic 20px Georgia, serif';
    context.fillText('a slow puzzle for switching off', width / 2, 146);
  } else if (world.phase === PHASE_PLAY) {
    context.fillStyle = rgba('225,226,245', 0.75 * alpha);
    context.font = '300 26px Georgia, serif';
    const word = world.rests === 0 ? 'turn the ring, gently' : 'the petals rest… the room grows darker';
    context.fillText(word, width / 2, height - 64);
  }
}

/** The small hint under the dial on the title screen. */
function drawHint(context, width, height, world) {
  if (world.phase !== PHASE_TITLE) return;
  context.textAlign = 'center';
  context.fillStyle = rgba('190,194,225', 0.8);
  context.font = '18px Georgia, serif';
  context.fillText('Drag the ring, or use the arrow keys — bring the glowing petal to the moth.', width / 2, height - 96);
  context.fillText('No score. No timer. Nothing to fail. Just turn, rest, and dim.', width / 2, height - 64);
}

/** The closing breathing cue: one slow circle, in for 4 s, out for 6 s. */
function drawBreath(context, width, height, world) {
  const cycle = BREATH_IN_SECONDS + BREATH_OUT_SECONDS;
  const inCycle = world.breathTime % cycle;
  const rising = inCycle < BREATH_IN_SECONDS;
  const fraction = rising
    ? inCycle / BREATH_IN_SECONDS
    : 1 - (inCycle - BREATH_IN_SECONDS) / BREATH_OUT_SECONDS;
  const centre = { x: width / 2, y: height / 2 - 20 };
  const radius = 46 + fraction * 118;

  // The breathing circle, glowing softly against the night.
  const glow = context.createRadialGradient(centre.x, centre.y, 8, centre.x, centre.y, radius + 40);
  glow.addColorStop(0, rgba('150,180,255', 0.5));
  glow.addColorStop(1, rgba('150,180,255', 0));
  context.fillStyle = glow;
  context.beginPath();
  context.arc(centre.x, centre.y, radius + 40, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = rgba('190,205,255', 0.85);
  context.beginPath();
  context.arc(centre.x, centre.y, radius, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = rgba('235,240,255', 0.6);
  context.lineWidth = 2;
  context.beginPath();
  context.arc(centre.x, centre.y, radius, 0, Math.PI * 2);
  context.stroke();

  context.textAlign = 'center';
  if (world.phase === PHASE_BREATH) {
    context.fillStyle = rgba('238,240,255', 0.92);
    context.font = '300 34px Georgia, serif';
    context.fillText(rising ? 'breathe in…' : 'breathe out…', width / 2, centre.y + radius + 64);
    context.fillStyle = rgba('185,190,225', 0.7);
    context.font = '18px Georgia, serif';
    context.fillText(`breath ${world.breathNumber} of ${3}`, width / 2, centre.y + radius + 98);
  } else {
    context.fillStyle = rgba('240,240,255', 0.95);
    context.font = '300 44px Georgia, serif';
    context.fillText('good night', width / 2, centre.y + radius + 64);
    context.fillStyle = rgba('185,190,225', 0.75);
    context.font = '18px Georgia, serif';
    context.fillText('the room is dark and quiet now — begin again whenever you like', width / 2, centre.y + radius + 100);
  }
}
