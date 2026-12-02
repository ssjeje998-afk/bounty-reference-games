// The three people who can be brought home off the flats, the five posts, and the numbers each post works by.
export const HAND_HP = 60;
export const HAIL_REACH = 2.4;
export const HOME_REACH = 7;
export const UNFED = 0.5;
export const WORK = {
  light: { saves: 0.15, best: 0.3 },
  guard: { reach: 12, every: 3, hit: 8, bestEvery: 2.2, bestHit: 14, netEvery: 11, netHold: 2.5 },
  nets: { hours: 4, best: 2 },
  mend: { perHour: 12, perWood: 40 },
  rest: { perHour: 8 },
};

const pct = (n) => Math.round(n * 100) + '%';
const g = WORK.guard;

export const HANDS = [
  { id: 'corrie', name: 'Corrie', trade: 'lamp trimmer', best: 'light', place: 'wreck', day: 2, x: 102, z: -20, found: 'Trimmed lamps on the ship that carried the name.' },
  { id: 'isk', name: 'Isk', trade: 'slinger', best: 'guard', place: 'chapel', day: 3, x: 76, z: -126, found: 'Kept the gulls off the drowned chapel, and then the rest.' },
  { id: 'dunn', name: 'Dunn', trade: 'netman', best: 'nets', place: 'oldpier', day: 4, x: -30, z: 174, found: 'Would not leave the pier while one net was still whole.' },
];
export const handById = Object.fromEntries(HANDS.map((h) => [h.id, h]));

export const POSTS = [
  { id: 'light', name: 'The Light', best: 'corrie', does: `the Light burns ${pct(WORK.light.saves)} slower (Corrie ${pct(WORK.light.best)})` },
  { id: 'guard', name: 'Guard', best: 'isk', does: `slings the nearest beast for ${g.hit} every ${g.every} s (Isk ${g.bestHit} every ${g.bestEvery} s, Dunn nets hounds ${g.netHold} s)` },
  { id: 'nets', name: 'The nets', best: 'dunn', does: `one fish into the store every ${WORK.nets.hours} h of flood (Dunn ${WORK.nets.best} h)` },
  { id: 'mend', name: 'Mending', best: null, does: `${WORK.mend.perHour} hp an hour to the worst tile, 1 driftwood per ${WORK.mend.perWood}` },
  { id: 'rest', name: 'Rest', best: null, does: `mends ${WORK.rest.perHour} of its own health an hour` },
];
export const postById = Object.fromEntries(POSTS.map((p) => [p.id, p]));
