// Where the ropefish's spine lies in each mode: s runs 0 at the mouth to 4 m at the tail.
const swim = (o, s, t) => o.set(Math.sin(s * 1.5 - t * 2.6) * 0.32, -0.16 + Math.sin(s * 2.1 - t * 2.1) * 0.46 * Math.min(1, 0.35 + s * 0.5), 0.7 - s * 0.72);
const low = (o, s, t) => o.set(Math.sin(s * 1.7 - t * 1.6) * 0.4, -0.34 + Math.max(0, Math.sin(s * 2.1 - t * 1.3)) * 0.42, 0.7 - s * 0.7);

const rear = (o, s, t, k) => {
  if (s < 1.9) {
    const u = 1 - s / 1.9;
    return o.set(Math.sin(t * 5 + s * 2) * 0.07, -0.1 + u * (0.5 + 1.3 * k) - Math.max(0, u - 0.72) * 0.7, -0.35 + Math.sin(u * 3.0) * 0.3 - u * 0.35 * k + Math.max(0, u - 0.66) * 1.5);
  }
  return o.set(Math.sin((s - 1.9) * 3.1) * 0.5, -0.14 + Math.max(0, Math.sin((s - 1.9) * 3.0 - t)) * 0.3, -0.3 - (s - 1.9) * 0.4);
};

const loop = (o, s, t, k) => {
  const u = Math.min(1, s / 3.1);
  const a = Math.PI * u;
  const go = Math.sin(Math.min(1, k) * Math.PI * 0.5);
  return o.set(Math.sin(s * 2) * 0.06, -0.2 + Math.sin(a) * 1.75 + (1 - go) * u * 0.3 + (u < 0.2 ? (0.2 - u) * 1.6 : 0), (0.4 + go * 1.9) * (1 - u) - 0.9 * u - Math.max(0, s - 3.1) * 0.5);
};

const knot = (o, s, t) => {
  const a = s * 4.3 + t * 3.2;
  const r = 0.52 + Math.sin(t * 6) * 0.04;
  const y = 1.0 - s * 0.36;
  return s < 0.35 ? o.set(Math.cos(a) * r * (s / 0.35), 1.0 + (0.35 - s) * 0.5, Math.sin(a) * r * (s / 0.35) + (0.35 - s) * 0.6) : o.set(Math.cos(a) * r, y, Math.sin(a) * r);
};

const slack = (o, s) => o.set(Math.sin(s * 1.9) * 0.45, -0.02, 0.9 - s * 0.6);
const sink = (o, s, t) => o.set(Math.sin(s * 2 - t * 8) * 0.25, -1.2 - s * 0.2, 0.7 - s * 0.8);

const BY_MODE = { lurk: low, stalk: low, tell: rear, strike: loop, steal: knot, dig: knot, dead: slack, flee: sink, stagger: slack };

/** coil(mode) -> (out, s, time, k) => point */
export const coil = (mode) => BY_MODE[mode] || swim;
