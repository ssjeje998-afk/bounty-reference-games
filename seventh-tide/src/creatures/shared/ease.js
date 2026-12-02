// Small motion maths for every creature: clamp, blend, ease, chase.
export const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
export const blend = (a, b, k) => a + (b - a) * k;
export const smooth = (k) => { const t = clamp(k); return t * t * (3 - 2 * t); };
export const easeOut = (k) => { const t = 1 - clamp(k); return 1 - t * t * t; };
export const easeIn = (k) => { const t = clamp(k); return t * t * t; };

/** Move a value toward a target at a rate per second, the same at any frame rate. */
export const chase = (now, target, rate, dt) => target + (now - target) * Math.exp(-rate * dt);
