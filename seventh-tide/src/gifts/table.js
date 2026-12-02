// The twelve gifts of the dawn, each one number that a rule reads. No imports: any rule may read this.
const pct = (n) => Math.round(n * 100) + '%';
const gift = (id, name, by, does) => ({ id, name, by, does: does(by) });

export const GIFTS = [
  gift('longwick', 'Long wick', 0.15, (n) => `the Light burns ${pct(n)} slower`),
  gift('dryfeet', 'Dry feet', 0.5, (n) => `deep water chills you ${pct(n)} less`),
  gift('keenedge', 'Keen edge', 0.15, (n) => `every spear thrust +${pct(n)}`),
  gift('broadback', 'Broad back', 4, (n) => `every stack holds ${n} more`),
  gift('ebbstride', 'Ebb stride', 0.15, (n) => `you wade ${pct(n)} faster`),
  gift('surehands', 'Sure hands', 0.25, (n) => `you gather ${pct(n)} faster`),
  gift('saltfed', 'Salt-fed', 0.2, (n) => `food fills you ${pct(n)} more`),
  gift('widelamp', 'Wide lamp', 1.5, (n) => `your lamp reaches ${n} m further`),
  gift('tarredposts', 'Tarred posts', 0.2, (n) => `everything you built takes ${pct(n)} less`),
  gift('seablood', 'Sea blood', 0.25, (n) => `the night chills you ${pct(n)} less`),
  gift('quickfoot', 'Quick foot', 0.5, (n) => `a dodge costs ${pct(n)} less strength`),
  gift('quietcoat', 'Quiet coat', 0.2, (n) => `beasts notice you ${pct(n)} nearer in`),
];
export const giftById = Object.fromEntries(GIFTS.map((g) => [g.id, g]));

/** Has this gift been taken? */
export const has = (run, id) => !!run.gifts && run.gifts.taken.includes(id);

/** The gift's number if it has been taken, else 0: what the rules read. */
export const giftOf = (run, id) => (has(run, id) ? giftById[id].by : 0);
