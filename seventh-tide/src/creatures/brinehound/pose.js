// How the brinehound holds itself: swimming, braced for the rush, reared back when it is struck, stretched in the leap.
import { clamp, smooth } from '../shared/ease.js';

/** Seconds a leap lasts. */
const LEAP = 0.42;

// up and ahead are metres over where it floats or stands. The rest are turns: pitch is the body's (below 0 = nose up),
// neck and head are each against the part before, gape is the jaw, near and far the two forelegs, wide their spread,
// trail the hind legs, long the stretch of the whole body.
const SWIM = { up: 0, ahead: 0, pitch: -0.24, neck: 0.17, head: -0.04, turn: 0, tilt: 0, gape: 0.07, near: -1.1, far: -1.1, wide: 0.3, trail: 0, long: 1 };
const STAND = { ...SWIM, pitch: 0, neck: 0, near: 0, far: 0, wide: 0.06 };
const BRACED = { ...SWIM, up: 0.27, pitch: -0.46, neck: 0.66, head: -0.26, gape: 0.92, near: -0.02, far: 0.1, wide: 0.46, trail: 0.2 };
const CROUCHED = { ...STAND, up: 0.06, pitch: -0.16, neck: 0.42, head: -0.22, gape: 0.92, near: -0.28, far: 0.06, wide: 0.42 };
const REARED = { ...SWIM, up: 0.36, ahead: -0.25, pitch: -0.62, neck: 0.42, head: -0.3, turn: 0.28, tilt: 0.12, gape: 0.95, near: -0.85, far: 0.42, wide: 0.24, trail: 0.15 };

const blend = (a, b, k) => Object.fromEntries(Object.keys(a).map((n) => [n, a[n] + (b[n] - a[n]) * k]));

/** One clean arc out of the water, paws first, body stretched, jaws wide until it lands. */
function leap(t) {
  const u = clamp(t / LEAP);
  const arc = 4 * u * (1 - u);
  return { up: arc * 1.15 + (u < 1 ? 0.1 : 0), ahead: u * 1.5, pitch: -0.42 + u * 0.9, neck: 0.42 - u * 0.36, head: -0.17 - u * 0.54, turn: 0, tilt: 0, gape: u < 0.8 ? 1.15 : 0.2, near: -0.85 - arc * 0.75, far: -0.95 - arc * 0.75, wide: 0.12, trail: 0.65 + arc * 0.5, long: 1 + arc * 0.1 };
}

/** hold(mode, seconds in it, wind-up 0..1, swims) -> every part of the pose */
export function hold(mode, t, k, swims) {
  const rest = swims ? SWIM : STAND;
  if (mode === 'strike') return leap(t);
  if (mode === 'tell') return blend(rest, swims ? BRACED : CROUCHED, smooth(k * 3));
  if (mode === 'stagger') return blend(rest, REARED, 1 - 0.3 * smooth(t - 1));
  if (mode === 'recover') return blend(rest, REARED, 1 - smooth((t - LEAP - 0.25) / 0.8));
  if (mode === 'circle') return { ...rest, neck: rest.neck + 0.16, turn: -0.5 };
  if (mode === 'stalk') return { ...rest, neck: rest.neck + 0.16 };
  if (mode === 'flee') return { ...rest, gape: 0.2 };
  return rest;
}

/** How fast it takes a pose up. */
export const haste = (mode) => (mode === 'strike' ? 40 : mode === 'stagger' ? 18 : mode === 'tell' ? 12 : 8);

/** The modes in which its legs are its own to swim or walk with. */
export const rows = (mode) => mode !== 'strike' && mode !== 'tell' && mode !== 'stagger' && mode !== 'dead';
