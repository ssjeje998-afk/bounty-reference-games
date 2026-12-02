// A slip of rice paper with a hand-cut edge and an indigo keyline: the piece every HUD part is printed on.
import { make } from './make.js';
import { cutEdge } from './cutEdge.js';

/** slip('vitals', { w, h, seed, tone }) -> { el, body }: el carries the paper, body takes the print. */
export function slip(cls, { w = 200, h = 80, seed = 1, wander = 1.4, tone = '' } = {}) {
  const el = make('div', 'slip ' + cls + (tone ? ' tone-' + tone : ''));
  const d = cutEdge(w, h, seed, wander);
  el.innerHTML = '<svg class="slip-paper" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">'
    + '<path class="slip-sheet" d="' + d + '"/><path class="slip-edge" d="' + d + '" vector-effect="non-scaling-stroke"/></svg>';
  const body = make('div', 'slip-body');
  el.appendChild(body);
  return { el, body };
}
