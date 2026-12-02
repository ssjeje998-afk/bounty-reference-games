// The parts of the page the HUD itself is printed on, as boxes the tags keep out of.
const BOSS_ROOM = 92;

/** hudZones(view, shown) -> [{ x0, y0, x1, y1 }]; shown says which of the passing slips are up, and any extra boxes. */
export function hudZones(view, shown = {}) {
  const k = Math.max(0.7, Math.min(1.7, Math.min(view.width / 1280, view.height / 800)));
  const w = view.width;
  const h = view.height;
  const under = shown.boss ? BOSS_ROOM * k : 0;
  const z = [
    { x0: 0, y0: 0, x1: 284 * k, y1: 194 * k }, { x0: w / 2 - 258 * k, y0: 0, x1: w / 2 + 258 * k, y1: 124 * k },
    { x0: w - 318 * k, y0: 0, x1: w, y1: 166 * k }, { x0: w / 2 - 290 * k, y0: h - 84 * k, x1: w / 2 + 290 * k, y1: h },
  ];
  if (shown.boss) z.push({ x0: w / 2 - 280 * k, y0: 120 * k, x1: w / 2 + 280 * k, y1: 124 * k + under });
  if (shown.warn) z.push({ x0: w / 2 - 236 * k, y0: 120 * k + under, x1: w / 2 + 236 * k, y1: 160 * k + under });
  if (shown.choice) z.push({ x0: w - 346 * k, y0: h - 136 * k, x1: w, y1: h });
  if (shown.turn) z.push({ x0: w / 2 - 216 * k, y0: h - 138 * k, x1: w / 2 + 216 * k, y1: h });
  if (shown.build) z.push({ x0: w / 2 - 596 * k, y0: h - 178 * k, x1: w / 2 + 596 * k, y1: h });
  return shown.extra ? z.concat(shown.extra) : z;
}
