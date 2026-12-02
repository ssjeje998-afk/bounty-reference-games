// A slip hung on a piece just put up for a few seconds: its name, a green BUILT, and in a few words what it answers.
import { make, hang } from '../dom/make.js';
import { text, show } from '../dom/keep.js';
import { pieceById } from '../../build/catalog.js';
import { DECK_Y, TILE, EDGES, tileOf } from '../../build/grid.js';
import { groundAt } from '../../world/terrain.js';
import { highWater } from '../../tide/tideTable.js';
import { dayOf } from '../../clock/dayClock.js';
import { shorten } from '../hurt/lineOf.js';
import { pointer, tail } from './pointer.js';
import { findSpot } from './findSpot.js';
import { hudZones } from './zones.js';

const HOLD = 4.2;
const FADE = 0.6;
const MAX = 3;
const LETTER = 12.6;
const SMALL = 9.6;

/** What each piece answers, in the few words a slip can carry. */
const SAYS = {
  netfence: 'brinehounds cannot cross', gate: 'hounds stay out, you pass', lamppost: 'longshanks keep out of its light', lampline: 'longshanks keep off this edge',
  spikes: 'rakecrabs: spikes under the plate', ladder: 'a way up when caught below', wall: 'stops wind, rushes and bills', roof: 'keeps off rain, cold and pluckers',
  brazier: 'warmth, and hounds keep off', smokerack: 'food that keeps for late nights', bench: 'makes iron spears', bunk: 'sleep the night through',
  bell: 'rings at anything silent', eeltrap: 'two eels from every flood', kite: 'pluckers keep 14 m off', chest: 'more room in the store',
  crabpot: 'crab meat from every flood', saltrack: 'salt for food that keeps', stormrod: 'takes the lightning', weir: 'swimmers at half speed',
  horn: 'one blast drives fogwalkers off', awning: 'keeps off rain and pluckers', stove: 'warms the whole deck', watchtower: 'names beasts twice as far',
  breakwater: "takes the undertow's blow", garden: 'food without a walk', punt: 'a road over the flood',
};
const TALL = { deck: 0.4, edge: 1.5, fixture: 1.9, ground: 1.1, roof: 2.8 };

/** A deck says how far it stands above tonight's water. */
function answerOf(run, e) {
  const piece = pieceById[e.piece];
  if (e.piece === 'deck') {
    const t = tileOf(run, e.gx, e.gz);
    const dry = DECK_Y[t ? t.deck : 1] - highWater(run, dayOf(run.t));
    return DECK_Y[t ? t.deck : 1].toFixed(1) + ' m: ' + (dry >= 0 ? 'dry tonight by ' : 'floods tonight by ') + Math.abs(dry).toFixed(1) + ' m';
  }
  return SAYS[e.piece] || shorten(String(piece.answers || '').toLowerCase(), 30);
}

/** Where the piece stands, from its foot to its top, in the world. */
function standing(run, e) {
  const piece = pieceById[e.piece];
  const [ex, ez] = e.edge && EDGES[e.edge] ? EDGES[e.edge] : [0, 0];
  const x = e.gx * TILE + ex * TILE * 0.5;
  const z = e.gz * TILE + ez * TILE * 0.5;
  const t = tileOf(run, e.gx, e.gz);
  const foot = t && t.deck && piece.kind !== 'ground' ? DECK_Y[t.deck] : groundAt(x, z);
  return { x, z, foot, top: foot + (TALL[piece.kind] || 1.2) };
}

/** The piece's box on the page, in the shape findSpot reads. */
function bodyOn(where, view) {
  const head = view.project(where.x, where.top, where.z);
  const foot = view.project(where.x, where.foot, where.z);
  if (!head.on && !foot.on) return null;
  const half = Math.max(14, Math.abs(foot.y - head.y) * 0.45);
  return { x0: head.x - half, x1: head.x + half, y0: head.y, y1: foot.y, cx: head.x, top: head.y, on: head.on };
}

function slot(parent) {
  const el = make('div', 'tag made');
  const name = make('b', 'tag-name');
  const box = make('span', 'tag-doing', 'BUILT');
  const says = make('span', 'tag-answer');
  const point = pointer();
  const lead = tail();
  hang(el, lead.el, hang(make('div', 'tag-line'), name, box), says, point.el);
  show(el, false);
  parent.appendChild(el);
  return { el, name, says, point, lead, made: null };
}

/** createBuiltTags(taken) -> { el, update(run, view, dt), boxes }; taken() gives the boxes the other tags and words stand in. */
export function createBuiltTags(taken = () => []) {
  const el = make('div', 'tags builts');
  const slots = Array.from({ length: MAX }, () => slot(el));
  let placed = [];
  return {
    el,
    get boxes() { return placed; },
    update(run, view, dt) {
      for (const e of run.events) {
        if (e.type !== 'built' || !pieceById[e.piece]) continue;
        const s = slots.find((k) => k.made && k.made.piece === e.piece) || slots.find((k) => !k.made) || slots.reduce((a, b) => (a.made.t > b.made.t ? a : b));
        s.made = { ...e, t: 0, says: answerOf(run, e), where: standing(run, e) };
      }
      const busy = [...hudZones(view), ...taken()];
      placed = [];
      for (const s of slots) {
        if (!s.made || (s.made.t += dt) > HOLD) { s.made = null; show(s.el, false); continue; }
        const body = bodyOn(s.made.where, view);
        const call = pieceById[s.made.piece].name.toUpperCase();
        const w = Math.max(call.length * LETTER + 'BUILT'.length * LETTER + 34, s.made.says.length * SMALL + 26);
        const h = 58;
        const spot = body && findSpot(body, w, h, view, busy.concat(placed), { most: 260 });
        show(s.el, !!spot);
        if (!spot) continue;
        placed.push(spot.box);
        text(s.name, call);
        text(s.says, s.made.says);
        s.el.style.opacity = String(Math.min(1, (HOLD - s.made.t) / FADE));
        s.el.style.transform = 'translate(' + spot.x.toFixed(1) + 'px,' + spot.y.toFixed(1) + 'px) translate(-50%,-100%)';
        s.point.aim(spot.mode === 'above', body.cx - spot.x, w);
        s.lead.reach(spot.mode === 'beside', body.cx - spot.x, body.y0 + (body.y1 - body.y0) * 0.4 - (spot.y - h / 2));
      }
    },
  };
}
