// The title: a printed book cover laid over the left of the live scene.
import { make, hang } from '../../hud/dom/make.js';
import { slip } from '../../hud/dom/slip.js';
import { seal } from '../../hud/dom/seal.js';
import { button } from '../frame/button.js';
import { titleBlock } from './lettering.js';
import { sevenMoons } from './sevenMoons.js';
import { modeList } from './modeList.js';

const LINE = 'At dawn the sea goes out twelve miles. At dusk it comes back, higher every night, with things in it. Keep the Hollin Light burning.';

export function createTitle({ hooks, stack }) {
  const el = make('div', 'screen screen-title');
  const cover = slip('cover', { w: 486, h: 748, seed: 61, wander: 2 });
  const inner = make('div', 'cover-in');
  const go = button('CONTINUE', () => hooks.continueRun(), 'big');
  hang(inner,
    make('div', 'cover-top', titleBlock()), make('div', 'cover-moons', sevenMoons()), make('p', 'cover-line', LINE), go, modeList((mode) => hooks.newRun(mode)),
    hang(make('div', 'cover-foot'), button('HOW TO PLAY', () => stack.open('help')), button('SETTINGS', () => stack.open('settings')), make('span', 'cover-seal', seal('7', 52))));
  cover.body.appendChild(inner);
  el.appendChild(cover.el);
  return { el, open() { go.classList.toggle('off', !(hooks.hasSave && hooks.hasSave())); } };
}
