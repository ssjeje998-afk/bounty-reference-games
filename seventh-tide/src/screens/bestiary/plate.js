// One plate of the bestiary: the woodcut portrait and the name, or a blank ink shadow.
import { make, hang } from '../../hud/dom/make.js';
import { picture } from '../../hud/icons/picture.js';

/** plate(creature, onPick) -> { el, set(met, chosen, portrait) } */
export function plate(creature, onPick) {
  const el = make('button', 'plate plate-' + creature.id);
  el.type = 'button';
  const art = make('span', 'plate-art', picture(creature.id));
  const name = make('b', 'plate-name', creature.name);
  hang(el, art, name);
  el.addEventListener('click', () => onPick(creature.id));
  let shown = null;
  return {
    el,
    set(met, chosen, portrait) {
      el.classList.toggle('unmet', !met);
      el.classList.toggle('on', chosen);
      name.textContent = met ? creature.name : '?';
      if (!portrait || portrait === shown) return;
      shown = portrait;
      art.replaceChildren(copyOf(portrait));
      el.classList.add('cut');
    },
  };
}

/** A portrait handed over as a canvas or as a data URL, copied so that it can be laid on more than one page. */
export function copyOf(portrait) {
  if (typeof portrait === 'string') {
    const img = new Image();
    img.src = portrait;
    return img;
  }
  const c = document.createElement('canvas');
  c.width = portrait.width;
  c.height = portrait.height;
  c.getContext('2d').drawImage(portrait, 0, 0);
  return c;
}
