// The three gifts offered at dawn, as cards to choose one from; the flats wait until one is taken.
import { make, hang } from '../../hud/dom/make.js';
import { picture } from '../../hud/icons/picture.js';
import { giftsOffered } from '../../hud/read/watchRead.js';

const PICTURE = {
  longwick: 'wick', dryfeet: 'eelboots', keenedge: 'ironspear', broadback: 'sled', ebbstride: 'boards', surehands: 'gloves',
  saltfed: 'salt', widelamp: 'lamp', tarredposts: 'tar', seablood: 'warmth', quickfoot: 'feather', quietcoat: 'mantle',
};

function card(g, n, take) {
  const b = make('button', 'gift', '<i>' + (n + 1) + '</i><span>' + picture(PICTURE[g.id] || g.id) + '</span><b>' + g.name + '</b><em>' + g.does + '</em>');
  b.type = 'button';
  b.addEventListener('click', () => take(g));
  return b;
}

/** giftCards(onTake) -> { el, draw(run), pending, key(event) } */
export function giftCards(onTake) {
  const el = make('div', 'gifts');
  let offered = [];
  return {
    el,
    get pending() { return offered.length > 0; },
    draw(run) {
      offered = run ? giftsOffered(run) : [];
      el.classList.toggle('off', !offered.length);
      el.replaceChildren(make('h3', '', 'YOUR ORDERS WERE KEPT: TAKE ONE GIFT'), hang(make('div', 'gift-row'), ...offered.map((g, i) => card(g, i, onTake))));
    },
    key(e) {
      const g = offered[Number(e.key) - 1];
      if (g) onTake(g);
      return !!g;
    },
  };
}
