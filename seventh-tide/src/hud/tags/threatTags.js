// Tags over the threats in frame and arrows for those outside it; only the two nearest say what they do.
import { make } from '../dom/make.js';
import { threatRead } from '../read/threatRead.js';
import { onscreenTag } from './onscreenTag.js';
import { edgeArrow } from './edgeArrow.js';
import { bodyBox, headBox, keeperBox } from './bodyBox.js';
import { bossNear, isReeling } from './bossSlip.js';
import { findSpot } from './findSpot.js';
import { hudZones } from './zones.js';

const MAX_TAGS = 3;
const MAX_EDGES = 2;
const FULL_REACH = 34;
const FAR_LEASH = 170;
const CLOSE = 16;

/** The threats as read, the one whose name stands under the scroll cut down to what it is doing. */
function readAll(run) {
  const boss = bossNear(run);
  return threatRead(run, 7).map((t) => (t.c === boss ? { ...t, boss: true, name: '', answer: '', doing: isReeling(boss) ? 'REELING' : t.doing } : t));
}

/** One threat of a kind is named, unless another of it is striking or open. */
function chooseSeen(all, view) {
  const kinds = new Set();
  const seen = [];
  const out = [];
  for (const t of all) {
    const body = bodyBox(t.c, view);
    if (body && (body.on || t.boss)) {
      if (seen.length >= MAX_TAGS || (kinds.has(t.c.kind) && !t.hot && t.dist > 4) || (t.c.mode === 'stagger' && t.dist < 6 && !t.boss)) continue;
      kinds.add(t.c.kind);
      seen.push({ t, body });
    } else if (out.length < MAX_EDGES && t.dist < 60 && !out.some((o) => o.c.kind === t.c.kind) && !kinds.has(t.c.kind)) out.push(t);
  }
  return { seen, out };
}

/** createThreatTags(shown): shown() says which passing slips are up, so tags keep off them. */
export function createThreatTags(shown = () => ({})) {
  const el = make('div', 'tags');
  const tags = Array.from({ length: MAX_TAGS }, onscreenTag);
  const edges = Array.from({ length: MAX_EDGES }, edgeArrow);
  for (const t of [...tags, ...edges]) el.appendChild(t.el);
  let placed = [];
  return {
    el,
    /** Where the tags and arrows stand this frame, for the prompt to keep off. */
    get boxes() { return placed; },
    update(run, view) {
      const all = readAll(run);
      const { seen, out } = chooseSeen(all, view);
      const near = [...seen].sort((a, b) => b.t.hot - a.t.hot || a.t.dist - b.t.dist).filter((s) => !s.t.boss && s.t.dist < FULL_REACH && !s.t.veiled && !s.t.open && (s.t.hot || s.t.c.hp >= s.t.c.max)).slice(0, 2);
      const me = keeperBox(run, view);
      const taken = [...hudZones(view, shown()), me];
      const heads = all.filter((t) => t.dist < CLOSE).map((t) => ({ id: t.c.id, box: bodyBox(t.c, view) })).filter((h) => h.box).map((h) => ({ id: h.id, box: headBox(h.box) }));
      const order = [...seen].sort((a, b) => b.t.hot - a.t.hot || near.includes(b) - near.includes(a) || a.t.dist - b.t.dist);
      let n = 0;
      for (const s of order) {
        const full = !!s.t.boss || near.includes(s);
        const size = tags[n].size(s.t, full);
        const others = heads.filter((h) => h.id !== s.t.c.id).map((h) => h.box);
        const away = s.body.cx < (me.x0 + me.x1) / 2 ? -1 : 1;
        const spot = findSpot(s.body, size.w, size.h, view, [...taken, ...others], { hot: s.t.hot, away, most: full ? 400 : FAR_LEASH });
        if (!spot) continue;
        taken.push(spot.box);
        tags[n].place(s.t, spot, s.body, full, size.w, size.h);
        n += 1;
      }
      for (let i = n; i < MAX_TAGS; i++) tags[i].hide();
      out.forEach((t, i) => edges[i].place(t, run, view, taken));
      placed = taken;
      for (let i = out.length; i < MAX_EDGES; i++) edges[i].hide();
    },
  };
}
