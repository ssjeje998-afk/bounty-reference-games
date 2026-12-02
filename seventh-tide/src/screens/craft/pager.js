// Turn the leaves of a group that has more pages than fit at this size.
import { make, hang } from '../../hud/dom/make.js';
import { text, show } from '../../hud/dom/keep.js';

/** pager(onTurn) -> { el, set(first, last, all) } */
export function pager(onTurn) {
  const el = make('div', 'pager');
  const back = make('button', 'pager-b', '&#9664;');
  const on = make('button', 'pager-b', '&#9654;');
  const at = make('b', 'pager-at');
  back.type = 'button';
  on.type = 'button';
  back.addEventListener('click', () => onTurn(-1));
  on.addEventListener('click', () => onTurn(1));
  hang(el, back, at, on);
  return {
    el,
    set(first, last, all) {
      show(el, all > 0);
      show(back, last - first + 1 < all);
      show(on, last - first + 1 < all);
      text(at, last - first + 1 < all ? (first === last ? first : first + ' to ' + last) + ' of ' + all : all + (all === 1 ? ' answer' : ' answers'));
    },
  };
}
