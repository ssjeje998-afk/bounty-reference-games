// The watch bill: the whole coming night on one sheet, redrawn the moment anything on it is changed.
import { make, hang } from '../../hud/dom/make.js';
import { html } from '../../hud/dom/keep.js';
import { sheet } from '../frame/sheet.js';
import { billRead } from '../../hud/read/watchRead.js';
import { nightDrawing } from './nightDrawing.js';
import { lightColumn } from './lightColumn.js';
import { handsColumn } from './handsColumn.js';
import { ordersColumn } from './ordersColumn.js';

const REREAD = 0.5;

export function createWatch({ hooks, stack }) {
  const s = sheet('watch', { title: 'THE WATCH BILL', mark: 'T', seed: 171, w: 1248, h: 788, onClose: () => stack.back() });
  const night = make('b', 'wb-night');
  s.title.after(night);
  const picture = make('div', 'wb-picture');
  const parts = [lightColumn(act), handsColumn(act), ordersColumn()];
  hang(s.body, picture, hang(make('div', 'wb-cols'), ...parts.map((p) => p.el)));
  let shown = '';
  let wait = 0;

  function act(name, ...args) {
    hooks.act(name, ...args);
    draw();
  }

  function draw() {
    const run = hooks.getRun();
    if (!run) return;
    const bill = billRead(run);
    const key = JSON.stringify(bill);
    if (key === shown) return;
    shown = key;
    night.textContent = 'NIGHT ' + bill.night + (bill.night > 7 ? '' : ' OF 7');
    html(picture, nightDrawing(bill));
    for (const p of parts) p.draw(bill);
  }

  return {
    el: s.el,
    open() { shown = ''; draw(); },
    update(dt) { wait -= dt; if (wait <= 0) { wait = REREAD; draw(); } },
  };
}
