// A printed button: a line of lettering that takes the red block when pointed at.
import { make } from '../../hud/dom/make.js';

/** button('RESUME', onClick, 'big') -> element */
export function button(label, onClick, cls = '') {
  const b = make('button', 'pbtn ' + cls, label);
  b.type = 'button';
  b.addEventListener('click', onClick);
  return b;
}
