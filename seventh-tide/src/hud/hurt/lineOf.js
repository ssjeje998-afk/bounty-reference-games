// What an event says on the warning line, cut to a length that fits under the scroll.
import { WEATHERS } from '../../weather/kinds.js';
import { handName } from '../read/watchRead.js';

const MOST = 36;
const LOOSE = /[,:;]?\s+(to|the|a|an|and|or|for|from|with|in|on|of|at|before|against|where|your)$/i;

/** Cut at a word, and drop any small words left hanging, so a long line still reads as a line. */
export function shorten(s, most = MOST) {
  if (s.length <= most) return s;
  const cut = s.slice(0, most + 1);
  let out = cut.slice(0, Math.max(cut.lastIndexOf(' '), 12));
  while (LOOSE.test(out)) out = out.replace(LOOSE, '');
  return out;
}

const HAND = { found: ' follows you home', home: ' is home: T posts the watch', unfed: ' went unfed: half work', down: ' is down until dawn' };
const ORDER = { done: 'Order kept: ', failed: 'Order broken: ' };

/** lineOf(event) -> text or null */
export function lineOf(e) {
  if (e.type === 'warn') return shorten(String(e.text));
  if (e.type === 'goal') return 'Done: ' + shorten(String(e.text), 26);
  if (e.type === 'weather') return WEATHERS[e.kind] ? WEATHERS[e.kind].name + ' comes in' : shorten(String(e.text || ''));
  if (e.type === 'light') return e.lit ? 'The Hollin Light is burning' : 'The Hollin Light is out';
  if (e.type === 'beacon') return 'A beacon answers';
  if (e.type === 'high') return 'High water';
  if (e.type === 'lightning') return e.rod ? 'The storm rod takes the lightning' : 'Lightning strikes';
  if (e.type === 'hand') return HAND[e.what] ? handName(e.id) + HAND[e.what] : null;
  if (e.type === 'order') return ORDER[e.state] ? ORDER[e.state] + shorten(String(e.text), 22) : null;
  if (e.type === 'notch') return 'Notch: ' + shorten(String(e.name), 26);
  if (e.type === 'phase') return e.n > 1 ? shorten(String(e.name)) : null;
  if (e.type === 'horn') return 'The horn sounds';
  return null;
}
