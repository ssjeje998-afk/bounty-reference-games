// How the undertow holds itself: searching, drawing back a sweep, raising a slam, the blow, the Light's posts, and its head laid down.
import { clamp, smooth, easeOut } from '../shared/ease.js';

/** Seconds a blow is seen to take. */
export const BLOW = 0.55;

// rise: metres over the water line. neck (+ lowers it), head, turn, tilt, jaw: turns. glow: the eyes' light, 1 = a steady lantern.
// Each arm: out (swung away from the head), lift (- raises it at the shoulder), fore (- raises the forearm), hand.
const ARM = { out: 0.08, lift: 0, fore: 0, hand: 0 };
const PLANTED = { ...ARM, out: -0.05, lift: 0.06 };
const BODY = { rise: 0, lean: 0, neck: -0.2, head: 0.16, turn: 0, tilt: 0, jaw: 0.16, glow: 1 };

const OUTSIDE = { out: 1.05, lift: -0.3, fore: -0.75, hand: -0.25 };
const ACROSS = { out: -0.95, lift: 0.06, fore: -0.4, hand: 0.25 };
const COILED = { out: -1.1, lift: -0.22, fore: -0.7, hand: -0.1 };
const FLUNG = { out: 1.1, lift: 0.04, fore: -0.35, hand: 0.1 };
const RAISED = { out: 0.2, lift: -0.75, fore: -1.45, hand: -0.55 };
const FALLEN = { out: -0.12, lift: 0.3, fore: 0.12, hand: 0.3 };
const LIMP = { out: 0.42, lift: 0.24, fore: 0.3, hand: 0.25 };
// The head is laid along the deck's edge, both eyes over the boards, where a spear reaches them.
const REEL = { rise: -0.1, lean: 0.06, neck: 0.78, head: -0.68, turn: 0.22, tilt: 0.26, jaw: 0.8, glow: 0.45 };

/** Where the leading and the other arm go in each blow: { from: wound up, to: struck }. A second beat comes back the way the first went. */
const SWINGS = {
  cone: { from: [OUTSIDE, PLANTED], to: [ACROSS, PLANTED] },
  back: { from: [COILED, PLANTED], to: [FLUNG, PLANTED] },
  circle: { from: [RAISED, RAISED], to: [FALLEN, FALLEN] },
};
const swing = (shape, beat) => SWINGS[shape === 'circle' ? 'circle' : beat === 2 ? 'back' : 'cone'];

const blend = (a, b, k) => Object.fromEntries(Object.keys(a).map((n) => [n, a[n] + (b[n] - a[n]) * k]));
const body = (over) => ({ ...BODY, ...over });
/** The leading arm's pose and the other's, put on the right hands. */
const arms = (lead, main, other = main) => [0, 1].map((i) => (i === lead ? main : other));

function tell({ shape, beat }, k, lead) {
  const up = smooth(k * 1.5);
  const { from } = swing(shape, beat);
  return { body: blend(BODY, body({ rise: shape === 'circle' ? 0.7 : 0.35, lean: -0.08, neck: -0.42, head: 0.3, jaw: 0.6, glow: 1.75 }), up), arms: arms(lead, blend(ARM, from[0], up), blend(ARM, from[1], up)) };
}

function blow({ shape, beat }, t, lead) {
  const k = easeOut(clamp(t / 0.22));
  const { from, to } = swing(shape, beat);
  return { body: body({ lean: 0.1 * k, neck: -0.42 + 0.7 * k, head: 0.3 - 0.5 * k, jaw: 0.95, glow: 1.5 }), arms: arms(lead, blend(from[0], to[0], k), blend(from[1], to[1], k)) };
}

/** hold({ mode, wind, swung, k, blowT, lead, time }) -> { body, arms: [right, left] } ; wind, swung = { shape, beat } of the blow drawn back and the one last struck */
export function hold({ mode, wind, swung, k, blowT, lead, time }) {
  if (mode === 'lurk' || mode === 'flee') return { body: body({ rise: -10.5, glow: 0.8 }), arms: arms(0, ARM) };
  if (mode === 'dead') return { body: { ...REEL, rise: -6, glow: 0 }, arms: arms(0, LIMP) };
  if (mode === 'stagger') return { body: { ...REEL, tilt: REEL.tilt + Math.sin(time * 7) * 0.05 }, arms: arms(0, LIMP) };
  if (blowT < BLOW) return blow(swung, blowT, lead);
  if (mode === 'tell') return tell(wind, k, lead);
  if (mode === 'recover') return { body: REEL, arms: arms(0, LIMP) };
  if (mode === 'dig') {
    const pull = [0, 1].map((i) => { const s = Math.sin(time * 2.3 + i * 2.4); return { out: -0.36, lift: 0.02 + s * 0.12, fore: -0.12 + s * 0.2, hand: 0.3 - s * 0.3 }; });
    return { body: body({ rise: 0.15, neck: -0.1 + Math.sin(time * 2.3) * 0.05, head: 0.22, turn: Math.sin(time * 0.6) * 0.14, jaw: 0.38 + Math.sin(time * 2.3) * 0.12, glow: 1.15 }), arms: pull };
  }
  // Stalking, it carries its head high and looks from side to side for the Light.
  const reach = [0, 1].map((i) => { const s = Math.sin(time * 0.8 + i * Math.PI); return { out: 0.1, lift: s * 0.12, fore: s * 0.14, hand: -s * 0.1 }; });
  return { body: body({ neck: -0.32, head: 0.26, turn: Math.sin(time * 0.55) * 0.42, jaw: 0.14 }), arms: reach };
}

/** How fast it takes a pose up: it is heavy, except in the blow and the fall of its head. */
export const haste = (mode, blowT) => (mode === 'stagger' ? 5 : blowT < BLOW ? 22 : mode === 'recover' ? 5 : mode === 'lurk' || mode === 'flee' || mode === 'dead' ? 0.7 : 3.4);
