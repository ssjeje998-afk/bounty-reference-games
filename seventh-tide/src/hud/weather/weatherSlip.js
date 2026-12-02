// Top right: the weather now as a picture and its name, and the words of what comes and what it will do.
import { slip } from '../dom/slip.js';
import { make, hang } from '../dom/make.js';
import { text, html, flag } from '../dom/keep.js';
import { picture } from '../icons/picture.js';
import { weatherRead } from '../read/weatherRead.js';
import { isLampHour } from '../../clock/lampHours.js';

export function createWeatherSlip() {
  const { el, body } = slip('weather', { w: 296, h: 88, seed: 9 });
  const pic = make('span', 'weather-pic');
  const name = make('b', 'weather-name');
  const head = make('b', 'weather-next');
  const does = make('span', 'weather-does');
  hang(body, hang(make('div', 'weather-now'), pic, name), hang(make('div', 'weather-words'), head, does));
  return {
    el,
    update(run) {
      const w = weatherRead(run);
      const dark = isLampHour(run.t);
      html(pic, picture(w.now === 'clear' && dark ? 'clearNight' : w.now));
      text(name, w.now.toUpperCase());
      const coming = w.next && w.next !== w.now;
      text(head, coming ? w.next.toUpperCase() + ' IN ' + Math.max(1, Math.round(w.inHours)) + ' h' : 'HOLDS 12 h');
      text(does, w.effect);
      flag(head, 'bad', coming && (w.next === 'squall' || w.next === 'frost'));
    },
  };
}
