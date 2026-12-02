// Where a slip hangs: over its own beast's head, or under its feet when it is about to strike (so that its teeth, and what stands
// behind it, stay in sight), or laid on its back when there is no room, and beside it with a tail only when none of these will do.
import { headBox } from './bodyBox.js';

const ABOVE = { rise: [0, 12, 26, 42], shift: [0, -0.12, 0.12, -0.24, 0.24, -0.36, 0.36] };
const LEVEL = [0.16, 0.36, 0.56, 0.76, 0];
const GAP = 16;
const EDGE = 14;

const hits = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
const clampX = (x, w, view) => Math.max(w / 2 + EDGE, Math.min(view.width - w / 2 - EDGE, x));
const boxAt = (x, y, w, h) => ({ x0: x - w / 2 - 4, x1: x + w / 2 + 4, y0: y - h - 4, y1: y + 2 });
const free = (b, taken) => b.y0 >= EDGE && !taken.some((t) => hits(b, t));

function above(body, w, h, view, taken) {
  for (const up of ABOVE.rise) {
    for (const side of ABOVE.shift) {
      const x = clampX(body.cx + side * w, w, view);
      const box = boxAt(x, body.top - GAP - up, w, h);
      if (Math.abs(x - body.cx) < w / 2 - 14 && free(box, taken)) return { x, y: body.top - GAP - up, box, mode: 'above' };
    }
  }
  return null;
}

/** Under it, on the ground or the water it stands in, keeping to the far side of it from the keeper. */
function below(body, w, h, view, taken, away) {
  for (const down of [0.2, 0.1, 0, 0.36, -0.1]) {
    for (const side of [0.1, 0.3, 0]) {
      const x = clampX(body.cx + away * side * w, w, view);
      const y = body.y1 + (body.y1 - body.y0) * down + h;
      const box = boxAt(x, y, w, h);
      if (y < view.height - 20 && free(box, taken)) return { x, y, box, mode: 'on' };
    }
  }
  return null;
}

/** Laid over the beast itself, on the far side of it from the keeper. */
function onBack(body, w, h, view, taken, away) {
  const tall = body.y1 - body.y0;
  if (tall < 34) return null;
  for (const side of [0.3, 0.55, 0.1, 0.8]) {
    for (const level of [0.62, 0.8, 0.45]) {
      const x = clampX(body.cx + away * side * (body.x1 - body.x0) * 0.5, w, view);
      const y = body.y0 + tall * level + h / 2;
      const box = boxAt(x, y, w, h);
      if (Math.abs(x - body.cx) < w * 0.75 + 30 && free(box, taken)) return { x, y, box, mode: 'on' };
    }
  }
  return null;
}

/** To the left or the right of it, level with its neck or lower, never over its own head. */
function beside(body, w, h, view, taken, most) {
  let best = null;
  const half = Math.min((body.x1 - body.x0) * 0.2, 60);
  const own = headBox(body);
  for (const dir of [-1, 1]) {
    for (const gap of [46, 64, 88, 24]) {
      const x = body.cx + dir * (half + gap + w / 2);
      if (x !== clampX(x, w, view)) continue;
      for (const level of LEVEL) {
        const y = body.y0 + (body.y1 - body.y0) * level + h / 2;
        const cost = gap + level * 60;
        const box = boxAt(x, y, w, h);
        if (cost > most || (best && cost >= best.cost) || hits(box, own) || !free(box, taken)) continue;
        best = { x, y, box, cost, mode: 'beside' };
      }
    }
  }
  return best;
}

/** findSpot(body, w, h, view, taken, { hot, away, most }) -> { x, y, box, mode } of the slip's foot, or null when no place is near enough. */
export function findSpot(body, w, h, view, taken, { hot = false, away = 1, most = 400 } = {}) {
  const back = () => onBack(body, w, h, view, taken, away);
  return (hot && (below(body, w, h, view, taken, away) || back())) || above(body, w, h, view, taken) || (!hot && w < 260 && back()) || beside(body, w, h, view, taken, most);
}
