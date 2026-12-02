// Dawn over the orders: what was kept is done; two done lay out three gifts, all three fill the store a little besides.
import { orderById } from './pool.js';
import { offerGifts } from '../gifts/deal.js';
import { storeRoom } from '../inventory/store.js';
import { push, note } from '../run/events.js';

export const FOR_GIFT = 2;
export const BUNDLE = { driftwood: 4, rope: 1, tallow: 1 };

/** Settle the orders of the night that has ended. */
export function settleOrders(run, night) {
  const { list, start } = run.orders;
  if (run.orders.night !== night || !list.length) return;
  for (const o of list) if (o.state === 'open') o.state = held(run, orderById[o.id], start) ? 'done' : 'failed';
  const done = list.filter((o) => o.state === 'done').length;
  run.stats.total.ordersDone = (run.stats.total.ordersDone || 0) + done;
  run.gifts.offer = null;
  if (done >= FOR_GIFT) offerGifts(run, night);
  if (done === list.length) bundle(run);
  push(run, { type: 'orders', done, of: list.length, gift: !!run.gifts.offer });
}

/** Does an order that is still open at dawn count as done? */
function held(run, order, start) {
  if (!order) return false;
  const state = order.test(run, start);
  if (state !== 'open') return state === 'done';
  return order.keeps ? true : !!order.atDawn && order.atDawn(run, start);
}

function bundle(run) {
  run.stats.total.fullOrders = (run.stats.total.fullOrders || 0) + 1;
  for (const [id, n] of Object.entries(BUNDLE)) run.store[id] = Math.min(Math.max(run.store[id] || 0, storeRoom(run)), (run.store[id] || 0) + n);
  note(run, 'All three orders done: a bundle in the store.');
}
