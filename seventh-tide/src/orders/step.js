// The orders through the night: one that is done or failed stays so.
import { orderById } from './pool.js';
import { push } from '../run/events.js';

/** Look at each open order. */
export function stepOrders(run) {
  const { list, start } = run.orders;
  for (const o of list) {
    if (o.state !== 'open' || !orderById[o.id]) continue;
    const now = orderById[o.id].test(run, start);
    if (now === 'open') continue;
    o.state = now;
    push(run, { type: 'order', id: o.id, text: o.text, state: now });
  }
}
