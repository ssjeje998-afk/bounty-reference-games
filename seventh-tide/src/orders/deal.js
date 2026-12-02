// Dusk: three orders that suit the night, dealt by the seed, one to keep and two of any kind.
import { ORDERS, orderById } from './pool.js';
import { duskNumbers } from './start.js';
import { rng, seedOf } from '../world/hash.js';

const DEALT = 3;

const clash = (id, chosen) => chosen.some((k) => (orderById[k].bars || []).includes(id) || (orderById[id].bars || []).includes(k));

/** Deal the orders of a night. */
export function dealOrders(run, night) {
  const roll = rng(seedOf('orders', run.seed * 43 + night));
  const pool = ORDERS.filter((o) => o.fits(run));
  const chosen = [];
  const draw = (from) => {
    const left = from.filter((o) => !chosen.includes(o.id) && !clash(o.id, chosen));
    if (left.length) chosen.push(left[Math.floor(roll() * left.length)].id);
  };
  draw(pool.filter((o) => o.keeps));
  while (chosen.length < DEALT) draw(pool);
  run.orders = { night, start: duskNumbers(run), list: chosen.map((id) => ({ id, text: orderById[id].text, state: 'open' })) };
}
