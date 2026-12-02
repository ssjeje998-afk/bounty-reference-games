// A threat outside the frame: an arrow pinned to the edge it points past, with its name and distance, slid along that edge
// until it is clear of other lettering.
import { make, hang } from '../dom/make.js';
import { text, flag, show } from '../dom/keep.js';

const ARROW = '<svg viewBox="0 0 30 30" width="30" height="30"><path d="M15 2 L28 26 L15 20 L2 26 Z" fill="var(--red)" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/></svg>';
const LETTER = 11.5;
const PIN = 14;
const TALL = 34;
const SLIDE = 18;
const BEHIND = 2.4;

/** Screen bearing of a world point from the player: 0 = ahead, positive = to the right. camYaw 0 looks along -z (play/hudView.js turns it so). */
export function bearingOn(run, c, camYaw) {
  const dx = c.x - run.player.x;
  const dz = c.z - run.player.z;
  const ahead = -dx * Math.sin(camYaw) - dz * Math.cos(camYaw);
  const right = dx * Math.cos(camYaw) - dz * Math.sin(camYaw);
  return Math.atan2(right, ahead);
}

const hits = (a, b) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
const boxAt = (side, at, w, view) => {
  if (side === 'bottom') return { x0: at - w / 2, x1: at + w / 2, y0: view.height - PIN - TALL, y1: view.height - PIN };
  const x0 = side === 'left' ? PIN : view.width - PIN - w;
  return { x0, x1: x0 + w, y0: at - TALL / 2, y1: at + TALL / 2 };
};

/** Where along an edge: the place wanted, or the nearest to it that is clear; null when the whole edge is taken. */
function slide(side, want, w, view, taken) {
  const along = side === 'bottom' ? view.width : view.height;
  const room = side === 'bottom' ? w / 2 + PIN : TALL / 2 + PIN;
  for (let i = 0; i * SLIDE < along; i++) {
    for (const at of i ? [want + i * SLIDE, want - i * SLIDE] : [want]) {
      if (at < room || at > along - room) continue;
      const box = boxAt(side, at, w, view);
      if (!taken.some((t) => hits(box, t))) return box;
    }
  }
  return null;
}

/** The edge a bearing points past, and how far along it. */
function edgeFor(a, view) {
  const side = a < 0 ? 'left' : 'right';
  if (Math.abs(a) > BEHIND) return ['bottom', view.width / 2 + Math.sin(a) * view.width * 0.6, side];
  return [side, view.height * (0.26 + 0.52 * Math.min(1, Math.max(0, (Math.abs(a) - 0.4) / (BEHIND - 0.4)))), side];
}

export function edgeArrow() {
  const el = make('div', 'edge');
  const arrow = make('span', 'edge-arrow', ARROW);
  const word = make('b', 'edge-word');
  hang(el, arrow, word);
  return {
    el,
    place(t, run, view, taken = []) {
      const a = bearingOn(run, t.c, view.camYaw || 0);
      const says = (t.name || t.doing) + ' ' + Math.round(t.dist) + ' m';
      const w = says.length * LETTER + 38;
      const [edge, want, side] = edgeFor(a, view);
      const pinned = slide(edge, Math.max(w / 2 + PIN, want), w, view, taken);
      const box = pinned || slide(side, view.height * 0.7, w, view, taken);
      show(el, !!box);
      if (!box) return;
      taken.push(box);
      const on = pinned ? edge : side;
      arrow.style.transform = 'rotate(' + (on === 'bottom' ? 180 : on === 'left' ? -90 : 90) + 'deg)';
      text(word, says);
      flag(el, 'hot', t.hot);
      flag(el, 'flip', on === 'right');
      const x = on === 'left' ? PIN : on === 'right' ? view.width - PIN : (box.x0 + box.x1) / 2;
      const shift = on === 'left' ? '0' : on === 'right' ? '-100%' : '-50%';
      el.style.transform = 'translate(' + x.toFixed(0) + 'px,' + ((box.y0 + box.y1) / 2).toFixed(0) + 'px) translate(' + shift + ',-50%)';
    },
    hide() { show(el, false); },
  };
}
