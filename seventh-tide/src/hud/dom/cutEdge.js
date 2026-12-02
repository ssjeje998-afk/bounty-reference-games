// A hand-cut paper outline: straight edges that wander a pixel or two, as a knife does.
/** cutEdge(w, h, seed, wander) -> an SVG path in a w by h box. */
export function cutEdge(w, h, seed = 1, wander = 1.4) {
  let a = seed * 9301 + 49297;
  const r = () => {
    a = (a * 16807) % 2147483647;
    return (a / 2147483647 - 0.5) * 2 * wander;
  };
  const pts = [];
  const along = (x0, y0, x1, y1) => {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 26));
    for (let i = 0; i < n; i++) pts.push([x0 + (x1 - x0) * (i / n) + r(), y0 + (y1 - y0) * (i / n) + r()]);
  };
  const m = wander + 1.2;
  along(m, m, w - m, m);
  along(w - m, m, w - m, h - m);
  along(w - m, h - m, m, h - m);
  along(m, h - m, m, m);
  return 'M' + pts.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L') + 'Z';
}
