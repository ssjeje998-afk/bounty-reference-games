// Read the watch: tonight's bill with every field filled in, the orders, the gifts, the notches and the people.
import { watchBill } from '../../watch/bill.js';
import { timeOf } from '../../watch/nightClock.js';
import { GIFTS } from '../../gifts/table.js';
import { FEATS } from '../../feats/table.js';
import { HANDS, POSTS, WORK, UNFED } from '../../hands/roster.js';
import { placeById } from '../../world/places.js';
import { moonFullness } from '../../clock/moonPhase.js';

const list = (v) => (Array.isArray(v) ? v : []);
const NO_DECK = -2;

/** billRead(run) -> the bill, with an empty list or a plain figure wherever the rules have nothing to say. */
export function billRead(run) {
  const b = watchBill(run);
  const standing = b.deck > NO_DECK;
  const light = { fuel: 0, burnsTill: 18, near: false, sea: false, ...b.light };
  const supper = { hunger: 0, atDawn: 0, ...b.supper };
  return {
    ...b, moon: moonFullness(timeOf(b.night, 18)), now: b.now ?? null, sea: list(b.sea), high: b.high ?? 0, deck: standing ? b.deck : null, dryBy: standing ? b.dryBy : null, weather: list(b.weather),
    arrivals: list(b.arrivals).map((a) => ({ n: 1, ready: false, ...a, why: String(a.why || '').replace(/ x(\d)/, ' ×$1') })), light: { ...light, feeds: list(light.feeds) }, supper: { ...supper, feeds: list(supper.feeds) },
    hands: list(b.hands), orders: list(b.orders), reward: b.reward || '', gifts: b.gifts || 0, notches: b.notches || 0,
  };
}

/** Tonight's orders as dealt, or none. */
export const ordersOf = (run) => list(run.orders && run.orders.list);

/** The gifts offered this dawn, as cards: [{ id, name, does }]. */
export const giftsOffered = (run) => list(run.gifts && run.gifts.offer).map((id) => GIFTS.find((g) => g.id === id)).filter(Boolean);

/** The gifts already taken, by name. */
export const giftsTaken = (run) => list(run.gifts && run.gifts.taken).map((id) => (GIFTS.find((g) => g.id === id) || { name: id }).name);

/** { cut, all, names }: the notches cut so far. */
export function notchesOf(run) {
  const names = FEATS.filter((f) => run.notches && run.notches[f.id]).map((f) => f.name);
  return { cut: names.length, all: FEATS.length, names };
}

export const handName = (id) => (HANDS.find((h) => h.id === id) || { name: id }).name;

/** Everyone who can stand a watch: those in the run, then those the flats still hold, with where each one waits. */
export function crewOf(bill) {
  return HANDS.map((h) => ({ ...h, where: placeById[h.place] ? placeById[h.place].name.replace(/^The |^Wreck of the /, '') : '', ...(bill.hands.find((b) => b.id === h.id) || { state: 'unseen' }) }));
}

/** The post after this one, going round. */
export const nextPost = (id) => POSTS[(POSTS.findIndex((p) => p.id === id) + 1) % POSTS.length].id;

const g = WORK.guard;
const DOES = {
  light: (h) => 'burns ' + Math.round((h.id === 'corrie' ? WORK.light.best : WORK.light.saves) * 100) + '% slower',
  guard: (h) => (h.id === 'dunn' ? 'nets rushing hounds' : 'slings for ' + (h.id === 'isk' ? g.bestHit : g.hit)),
  nets: (h) => 'a fish per ' + (h.id === 'dunn' ? WORK.nets.best : WORK.nets.hours) + ' h',
  mend: () => 'mends ' + WORK.mend.perHour + ' an hour',
  rest: () => 'heals ' + WORK.rest.perHour + ' an hour',
};

/** What this hand does at its post, in its own numbers; unfed, what is left of it. */
export function workLine(h) {
  if (h.fed === false) return 'unfed: works at ' + Math.round(UNFED * 100) + '%';
  return DOES[h.post] ? DOES[h.post](h) : h.does || '';
}
