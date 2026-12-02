// A screen's paper sheet: hand-cut edge, title, seal and close mark, with the live scene left showing around it.
import { make, hang } from '../../hud/dom/make.js';
import { slip } from '../../hud/dom/slip.js';
import { seal } from '../../hud/dom/seal.js';

/** sheet('craft', { title, w, h, mark, onClose }) -> { el, body, title } (el is the whole-screen layer). */
export function sheet(cls, { title = '', w = 1160, h = 720, mark = '', seed = 51, onClose = null } = {}) {
  const el = make('div', 'screen screen-' + cls);
  const s = slip('sheet sheet-' + cls, { w, h, seed, wander: 2.2 });
  s.el.style.width = w + 'px';
  s.el.style.height = h + 'px';
  const head = make('div', 'sheet-head');
  const name = make('h2', 'sheet-title', title);
  hang(head, mark ? make('span', 'sheet-mark', seal(mark, 58)) : null, name);
  if (onClose) {
    const x = make('button', 'sheet-close', 'ESC');
    x.type = 'button';
    x.addEventListener('click', onClose);
    head.appendChild(x);
  }
  const body = make('div', 'sheet-body');
  if (title) s.body.appendChild(head);
  s.body.appendChild(body);
  el.appendChild(s.el);
  return { el, body, paper: s.el, title: name };
}
