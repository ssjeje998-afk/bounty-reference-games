// Where each moth of the swarm flies: a loose drifting column, a tight ball round a lamp, or scattered.
/** flight(o, i, mode, time, modeT): writes { x, y, z } for moth i about the swarm's middle */
export function flight(o, i, mode, t, modeT) {
  const a = t * (0.9 + (i % 5) * 0.13) * (i % 2 ? 1 : -1) + i * 2.4;
  const b = t * (1.1 + (i % 3) * 0.21) + i * 1.7;
  if (mode === 'circle' || mode === 'tell' || mode === 'strike') {
    const r = 0.42 + (i % 4) * 0.09;
    const lat = Math.sin(b * 1.4) * 1.1;
    o.set(Math.cos(a * 2.2) * Math.cos(lat) * r, Math.sin(lat) * r * 1.1, Math.sin(a * 2.2) * Math.cos(lat) * r);
  } else if (mode === 'flee') {
    const far = 0.8 + Math.min(4, modeT * 2.4);
    o.set(Math.cos(i * 2.4) * far, 0.4 + far * 0.55 + Math.sin(b * 3) * 0.2, Math.sin(i * 2.4) * far);
  } else if (mode === 'dead') {
    o.set(Math.cos(i * 2.4) * 0.5, -1.25, Math.sin(i * 2.4) * 0.5);
  } else {
    o.set(Math.cos(a) * (0.45 + (i % 3) * 0.28), ((i / 16) * 2 - 1) * 0.95 + Math.sin(b) * 0.22, Math.sin(a) * (0.45 + (i % 3) * 0.28));
  }
  return o;
}
