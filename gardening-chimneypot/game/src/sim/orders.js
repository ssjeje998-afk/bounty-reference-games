// Orders from downstairs and the street: Café Ondine's weekly menu, the florist, the pickle-maker.
// Each wants certain crops by a certain day, so what you sow now is shaped by who is asking.
import { makeRng } from './rng.js';
import { cropById, SEASON_DAYS } from './cropBook.js';

const CUSTOMERS = [
  { from: 'Café Ondine', note: 'Pesto Friday', wants: [['basil', 6]], weekday: 4, reward: 140, seasons: [1] },
  { from: 'Café Ondine', note: 'Roof salad lunch', wants: [['lettuce', 2], ['radish', 6]], weekday: 2, reward: 120, seasons: [0, 1, 2] },
  { from: 'Café Ondine', note: 'Tomato tart week', wants: [['tomato', 8], ['basil', 2]], weekday: 5, reward: 260, seasons: [1] },
  { from: 'Mrs Abiola, No. 4', note: 'Jollof for the party', wants: [['tomato', 4], ['chilli', 5]], weekday: 6, reward: 190, seasons: [1] },
  { from: 'Pell & Daughter', note: 'Pickle jars', wants: [['beetroot', 6], ['carrot', 4]], weekday: 3, reward: 170, seasons: [0, 1, 2] },
  { from: 'Weaver Row florist', note: 'Sunflower buckets', wants: [['sunflower', 3], ['marigold', 6]], weekday: 5, reward: 210, seasons: [1] },
  { from: 'Café Ondine', note: 'Soup of the week', wants: [['chard', 3], ['kale', 3]], weekday: 2, reward: 130, seasons: [2, 3] },
  { from: 'The Lantern Fair', note: 'Biggest pumpkin', wants: [['pumpkin', 1]], weekday: 6, reward: 320, seasons: [1, 2] },
];

/** Two or three orders for the coming week. */
export function makeOrders(seed, doy) {
  const rng = makeRng(seed * 31 + doy);
  const season = Math.floor(doy / SEASON_DAYS);
  const pool = CUSTOMERS.filter((c) => c.seasons.includes(season));
  const n = Math.min(pool.length, 3);
  const out = [];
  while (out.length < n && pool.length) {
    const c = pool.splice(Math.floor(rng.next() * pool.length), 1)[0];
    const dueDoy = doy - (doy % 7) + c.weekday + (out.length > 1 ? 7 : 0);
    out.push({
      from: c.from, note: c.note, dueDoy: Math.max(dueDoy, doy + 2), reward: c.reward, state: 'open',
      items: c.wants.map(([id, want]) => ({ id, name: cropById[id].name, want })),
    });
  }
  return out;
}
