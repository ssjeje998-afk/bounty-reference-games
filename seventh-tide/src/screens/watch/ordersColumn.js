// Tonight's three orders with their boxes, and what two of them earn.
import { make, hang } from '../../hud/dom/make.js';
import { orderBox } from '../../hud/weather/orderBoxes.js';
import { column } from './column.js';

const row = (o) => hang(make('div', 'wb-row ' + o.state, orderBox(o.state)), make('b', 'wb-order', o.text));

/** ordersColumn() -> { el, draw(bill) } */
export function ordersColumn() {
  const c = column('orders', 'ORDERS');
  return {
    el: c.el,
    draw(bill) {
      const rows = bill.orders.length ? bill.orders.slice(0, 3).map(row) : [make('p', 'wb-bare', 'Three orders are given at dusk.')];
      if (bill.reward) rows.push(make('p', 'wb-reward', bill.reward));
      c.set(bill.orders.filter((o) => o.state === 'done').length + ' done', rows);
    },
  };
}
