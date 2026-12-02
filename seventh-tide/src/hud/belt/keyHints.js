// Bottom left, on the first day only: one line of the keys that open things.
import { make } from '../dom/make.js';
import { show } from '../dom/keep.js';
import { dayOf } from '../../clock/dayClock.js';
import { KEYS } from '../keys.js';

const LINES = [[KEYS.craft, 'craft'], [KEYS.build, 'build'], [KEYS.map, 'chart'], [KEYS.wear, 'wear'], [KEYS.bestiary, 'beasts'], [KEYS.watch, 'watch'], [KEYS.help, 'help']];

export function createKeyHints() {
  const el = make('div', 'key-hints');
  el.innerHTML = LINES.map(([k, w]) => '<span><b>' + k + '</b> ' + w + '</span>').join('');
  return { el, update: (run) => show(el, dayOf(run.t) === 1) };
}
