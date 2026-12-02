// The store at Hollin: what stays dry at home and what goes on the belt.
import { make, hang } from '../../hud/dom/make.js';
import { sheet } from '../frame/sheet.js';
import { button } from '../frame/button.js';
import { picture } from '../../hud/icons/picture.js';
import { itemName } from '../../inventory/items.js';

export function createStore({ hooks, stack }) {
  const s = sheet('store', { title: 'THE STORE', seed: 141, w: 760, h: 560, onClose: () => stack.back() });
  const shelf = make('div', 'shelf');
  const belt = make('div', 'shelf shelf-belt');
  hang(s.body, shelf, make('h3', 'store-belt', 'ON THE BELT'), belt, button('STOW EVERYTHING', () => { hooks.act('stowAll'); draw(); }, 'big'));

  const cell = (id, n, onClick) => {
    const b = make('button', 'good', '<span>' + picture(id) + '</span><b>' + n + '</b><i>' + itemName(id) + '</i>');
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  };

  function draw() {
    const run = hooks.getRun();
    const goods = Object.entries(run.store || {}).filter(([, n]) => n > 0);
    shelf.replaceChildren(...(goods.length ? goods.map(([id, n]) => cell(id, n, () => { hooks.act('fetchItem', id, 1); draw(); })) : [make('p', 'store-empty', 'Nothing laid by yet.')]));
    belt.replaceChildren(...run.belt.map((b, i) => (b ? cell(b.id, b.n, () => { hooks.act('stow', i); draw(); }) : make('span', 'good empty'))));
  }

  return { el: s.el, open: draw };
}
