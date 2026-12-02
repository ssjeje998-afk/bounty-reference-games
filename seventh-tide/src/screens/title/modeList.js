// The three ways to begin.
import { MODES } from '../../body/difficulty.js';
import { make, hang } from '../../hud/dom/make.js';

/** modeList(onPick) -> element */
export function modeList(onPick) {
  const el = make('div', 'mode-list');
  for (const [id, m] of Object.entries(MODES)) {
    const b = make('button', 'mode mode-' + id, '<b>' + m.name + '</b><span>' + m.text + '</span>');
    b.type = 'button';
    b.addEventListener('click', () => onPick(id));
    el.appendChild(b);
  }
  return hang(make('div', 'mode-wrap'), el);
}
