// One setting: a word and a slider or a switch.
import { make, hang } from '../../hud/dom/make.js';

/** rangeRow('Volume', { min, max, step }, get, set) -> { el, refresh() } */
export function rangeRow(word, { min = 0, max = 1, step = 0.05 }, get, set) {
  const el = make('label', 'set-row', '<b>' + word + '</b>');
  const input = make('input', 'set-range');
  Object.assign(input, { type: 'range', min, max, step });
  const out = make('span', 'set-out');
  const refresh = () => { input.value = get(); out.textContent = Math.round(get() * 100) + '%'; };
  input.addEventListener('input', () => { set(Number(input.value)); refresh(); });
  hang(el, input, out);
  return { el, refresh };
}

/** switchRow('Reduce flashes', get, set) -> { el, refresh() } */
export function switchRow(word, get, set) {
  const el = make('label', 'set-row', '<b>' + word + '</b>');
  const b = make('button', 'set-switch');
  b.type = 'button';
  const refresh = () => { b.textContent = get() ? 'ON' : 'OFF'; b.classList.toggle('on', !!get()); };
  b.addEventListener('click', (e) => { e.preventDefault(); set(!get()); refresh(); });
  hang(el, b, make('span', 'set-out'));
  return { el, refresh };
}
