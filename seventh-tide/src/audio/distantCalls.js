// Creatures heard before they are seen: the nearest one calls now and then, louder as it comes.
import { CALLS } from './calls/calls.js';

const GAP = { longshank: 9, falselamp: 8, rakecrab: 5, brinehound: 5.5, siftworm: 6, plucker: 6, undertow: 11 };

/** createDistantCalls(bus, ear) -> (run, dt) */
export function createDistantCalls(bus, ear) {
  const wait = {};
  return (run, dt) => {
    for (const k in wait) wait[k] -= dt;
    for (const c of run.creatures) {
      if (c.mode === 'dead' || (wait[c.kind] || 0) > 0 || !CALLS[c.kind]) continue;
      const h = ear(run, c.x, c.z, c.kind === 'undertow' ? 160 : 70);
      if (h.k < 0.06) continue;
      CALLS[c.kind].far(bus, h.pan, h.k);
      wait[c.kind] = GAP[c.kind] * (0.8 + ((run.t * 37) % 1) * 0.5);
    }
  };
}
