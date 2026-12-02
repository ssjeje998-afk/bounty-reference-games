// One column of the bill's lower half: its heading, a short figure beside it, and rows.
import { make, hang } from '../../hud/dom/make.js';
import { text } from '../../hud/dom/keep.js';

/** column('light', 'THE LIGHT') -> { el, set(figure, [row elements]) } */
export function column(cls, title) {
  const el = make('section', 'wb-col wb-' + cls);
  const fig = make('b', 'wb-fig');
  const rows = make('div', 'wb-rows');
  hang(el, hang(make('h3', '', title + ' '), fig), rows);
  return { el, set(figure, list) { text(fig, figure); rows.replaceChildren(...list); } };
}

/** A row's stamp: a red block that does one thing, or says why it cannot. */
export function stamp(label, on, onClick) {
  const b = make('button', 'wb-stamp', label);
  b.type = 'button';
  b.disabled = !on;
  b.addEventListener('click', onClick);
  return b;
}
