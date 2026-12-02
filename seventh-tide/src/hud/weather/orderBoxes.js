// The three boxes of the night's orders, under the word that says what they are: open, ticked green, or crossed red.
import { make, hang } from '../dom/make.js';
import { html, show, text } from '../dom/keep.js';
import { ordersOf } from '../read/watchRead.js';

const MARK = { done: '<path d="M8 17 L14 24 L26 8" stroke="#fff6e2" stroke-width="5.5"/>', failed: '<path d="M9 9 L23 23 M23 9 L9 23" stroke="#fff6e2" stroke-width="5.5"/>' };
const FILL = { done: '#2f7d48', failed: '#c8402a' };

/** orderBox('done') -> SVG text of one box */
export const orderBox = (state) => '<svg class="obox" viewBox="0 0 32 32"><path d="M2 3 L30 2 L30 29.5 L2.5 30 Z" fill="' + (FILL[state] || '#fbf3dc') + '" stroke="#18233f" stroke-width="3" stroke-linejoin="round"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">' + (MARK[state] || '') + '</g></svg>';

/** createOrderBoxes() -> { el, update(run, on) }: the three boxes in a row, hidden when there are no orders. */
export function createOrderBoxes() {
  const el = make('span', 'oboxes');
  const row = make('span', 'obox-row');
  const label = make('em', 'obox-word', 'orders');
  hang(el, label, row);
  return {
    el,
    update(run, on) {
      const orders = on ? ordersOf(run) : [];
      show(el, orders.length > 0);
      text(label, 'orders ' + orders.filter((o) => o.state === 'done').length + '/' + orders.length);
      html(row, orders.slice(0, 3).map((o) => orderBox(o.state)).join(''));
      return orders.length > 0;
    },
  };
}
