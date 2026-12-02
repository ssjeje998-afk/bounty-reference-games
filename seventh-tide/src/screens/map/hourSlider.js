// The hour ruler under the chart: drag it to see the flats at any hour of tonight.
import { make, hang } from '../../hud/dom/make.js';
import { hourOfDay } from '../../clock/dayClock.js';
import { clockOf } from './placeNote.js';

/** hourSlider(onChange) -> { el, set(hour), value, now(run) } in hours after dawn */
export function hourSlider(onChange) {
  const el = make('div', 'hours');
  const input = make('input', 'hours-in');
  Object.assign(input, { type: 'range', min: 0, max: 24, step: 0.1 });
  const label = make('b', 'hours-now');
  hang(el, label, input);
  let value = 0;
  function set(h, tell = true) {
    value = Math.max(0, Math.min(24, h));
    input.value = value;
    label.textContent = clockOf(value);
    if (tell) onChange(value);
  }
  input.addEventListener('input', () => set(Number(input.value)));
  return { el, set, get value() { return value; }, now: (run) => (hourOfDay(run.t) + 18) % 24 };
}
