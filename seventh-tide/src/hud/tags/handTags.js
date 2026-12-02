// The watch's people on the picture: a tag over a castaway who waves, a short bar over anyone hurt,
// and at dusk and by night a small slip on each hand at a post: name, post, and what that post does.
import { make, hang } from '../dom/make.js';
import { show, style, text, flag } from '../dom/keep.js';
import { handName, workLine } from '../read/watchRead.js';
import { hourOfDay } from '../../clock/dayClock.js';
import { pointer, tail } from './pointer.js';
import { keeperBox } from './bodyBox.js';
import { findSpot } from './findSpot.js';
import { hudZones } from './zones.js';

const TALL = 2.5;
const FULL_HP = 60;
const FAR = 90;
const SAYS = { waiting: ', waving' };

function slot(parent) {
  const tag = make('div', 'tag');
  const strip = make('div', 'tag-line');
  const name = make('b', 'tag-name');
  const point = pointer();
  const bar = make('i', 'lifebar');
  hang(tag, hang(strip, name), point.el);
  hang(parent, tag, bar);
  return { tag, name, point, bar };
}

export function createHandTags() {
  const el = make('div', 'handtags');
  const slots = Array.from({ length: 3 }, () => slot(el));
  let boxes = [];
  return {
    el,
    /** Where tags stand now, for the other tags to keep off. */
    get boxes() { return boxes; },
    update(run, view) {
      boxes = [];
      slots.forEach((s, i) => {
        const h = run.hands && run.hands[i];
        const tall = h && h.state === 'waiting' ? TALL + 0.9 : TALL;
        const at = h ? view.project(h.x, (h.y || 0) + tall, h.z) : null;
        const far = h ? Math.hypot(h.x - run.player.x, h.z - run.player.z) : 0;
        const named = !!at && at.on && !!SAYS[h.state] && far < FAR;
        const hurt = !!at && at.on && h.state !== 'waiting' && h.hp < (h.max || FULL_HP);
        show(s.tag, named);
        show(s.bar, hurt);
        const put = at ? 'translate(' + at.x.toFixed(1) + 'px,' + at.y.toFixed(1) + 'px) translate(-50%,-100%)' : '';
        if (named) {
          text(s.name, handName(h.id).toUpperCase() + SAYS[h.state]);
          s.point.aim(true, 0, 200);
          s.tag.style.transform = put;
          boxes.push({ x0: at.x - 110, y0: at.y - 48, x1: at.x + 110, y1: at.y });
        }
        if (hurt) { style(s.bar, '--k', Math.max(0, h.hp / (h.max || FULL_HP)).toFixed(2)); s.bar.style.transform = put; }
      });
    },
  };
}

// ------------------------------------------------------------------ the hands on duty

const POSTED = new Set(['light', 'guard', 'nets', 'mend']);
const NEAR = 30;
const BODY = 1.9;
const CAPS = 10.4;
const LOWER = 8.6;
const LINE = 26;
const UNDER = 21;
const LEASH = 150;
/** How far a slip leans away from a hand standing beside, as a share of its width. */
const LEAN = 0.3;

/** Dusk and the night: when the posts are stood. */
const onWatch = (run) => { const h = hourOfDay(run.t); return h >= 16.5 || h < 6.6; };

/** Every blow on its way, as the box its painted shape takes on the page. */
function tellBoxes(run, view) {
  const out = [];
  for (const c of run.creatures) {
    if (!c.tell || c.mode !== 'tell') continue;
    const pts = [[-1, 0], [1, 0], [0, -1], [0, 1]].map(([dx, dz]) => view.project(c.tell.x + dx * c.tell.r, c.y || 0, c.tell.z + dz * c.tell.r)).filter((p) => p.front !== false);
    if (pts.length) out.push({ x0: Math.min(...pts.map((p) => p.x)), x1: Math.max(...pts.map((p) => p.x)), y0: Math.min(...pts.map((p) => p.y)) - 10, y1: Math.max(...pts.map((p) => p.y)) + 10 });
  }
  return out;
}

function dutySlot(parent) {
  const el = make('div', 'tag small duty');
  const name = make('b', 'tag-name');
  const post = make('span', 'tag-doing');
  const says = make('span', 'tag-answer');
  const point = pointer();
  const lead = tail();
  hang(el, lead.el, hang(make('div', 'tag-line'), name, post), says, point.el);
  show(el, false);
  parent.appendChild(el);
  return { el, name, post, says, point, lead };
}

/** createDutyTags(taken) -> { el, update(run, view), boxes }; taken() gives what the threat tags, words and built slips hold. */
export function createDutyTags(taken = () => []) {
  const el = make('div', 'tags duties');
  const slots = Array.from({ length: 3 }, () => dutySlot(el));
  let placed = [];
  return {
    el,
    get boxes() { return placed; },
    update(run, view) {
      placed = [];
      const busy = onWatch(run) ? [...hudZones(view), keeperBox(run, view), ...tellBoxes(run, view), ...taken()] : null;
      const hands = (run.hands || []).filter((h) => h.state === 'home' && POSTED.has(h.post) && Math.hypot(h.x - run.player.x, h.z - run.player.z) < NEAR);
      const bodies = busy ? hands.map((h) => { const a = view.project(h.x, (h.y || 0) + BODY, h.z); const b = view.project(h.x, h.y || 0, h.z); const half = Math.max(10, (b.y - a.y) * 0.24); return { x0: a.x - half, x1: a.x + half, y0: a.y - 6, y1: b.y }; }) : [];
      if (busy) busy.push(...bodies);
      const heads = hands.map((h) => view.project(h.x, (h.y || 0) + BODY, h.z)).filter((p) => p.on);
      const mid = heads.length > 1 ? heads.reduce((a, p) => a + p.x, 0) / heads.length : null;
      slots.forEach((s, i) => {
        const h = busy && hands[i];
        const head = h ? view.project(h.x, (h.y || 0) + BODY, h.z) : null;
        const foot = h ? view.project(h.x, h.y || 0, h.z) : null;
        if (!h || !head.on) { show(s.el, false); return; }
        const body = { x0: head.x - 12, x1: head.x + 12, y0: head.y, y1: foot.y, cx: head.x, top: head.y, on: true };
        const lean = mid === null ? 0 : Math.sign(head.x - mid) * LEAN;
        const call = handName(h.id).toUpperCase();
        const word = h.post.toUpperCase();
        const line = workLine(h);
        const w = (call.length + word.length) * CAPS + 26;
        const full = Math.max(w, line.length * LOWER + 20);
        let spot = findSpot({ ...body, cx: body.cx + lean * full }, full, LINE + UNDER, view, busy.concat(placed), { most: LEASH });
        const short = !spot;
        if (short) spot = findSpot({ ...body, cx: body.cx + lean * w }, w, LINE, view, busy.concat(placed), { most: LEASH });
        show(s.el, !!spot);
        if (!spot) return;
        placed.push(spot.box);
        text(s.name, call);
        text(s.post, word);
        text(s.says, short ? '' : line);
        flag(s.el, 'unfed', h.fed === false);
        s.el.style.transform = 'translate(' + spot.x.toFixed(1) + 'px,' + spot.y.toFixed(1) + 'px) translate(-50%,-100%)';
        s.point.aim(spot.mode === 'above', body.cx - spot.x, short ? w : full);
        s.lead.reach(spot.mode === 'beside', body.cx - spot.x, body.y0 + (body.y1 - body.y0) * 0.3 - (spot.y - (short ? LINE : LINE + UNDER) / 2));
      });
    },
  };
}
