// Pause: a narrow slip with the few things you stop for.
import { make, hang } from '../../hud/dom/make.js';
import { sheet } from '../frame/sheet.js';
import { button } from '../frame/button.js';
import { clockText, dayOf } from '../../clock/dayClock.js';
import { giftsTaken, notchesOf } from '../../hud/read/watchRead.js';

const PAGES = [['THE WATCH BILL', 'watch', 'T'], ['HOW TO PLAY', 'help', 'H'], ['THE ALMANAC', 'craft', 'C'], ['CHART', 'map', 'M'], ['WHAT YOU WEAR', 'wear', 'V'], ['BESTIARY', 'bestiary', 'N'], ['SETTINGS', 'settings', '']];

/** What has been earned so far, in one line. */
function earned(run) {
  const n = notchesOf(run);
  const g = giftsTaken(run).length;
  return n.cut + ' of ' + n.all + ' notches, ' + g + (g === 1 ? ' gift' : ' gifts');
}

export function createPause({ hooks, stack }) {
  const s = sheet('pause', { title: 'PAUSED', seed: 121, w: 460, h: 740 });
  const when = make('p', 'pause-when');
  const tally = make('p', 'pause-when pause-tally');
  hang(s.body, when, tally, button('RESUME', () => { stack.close(); if (hooks.resume) hooks.resume(); }, 'big'),
    ...PAGES.map(([word, name, key]) => button(word + (key ? '<i>' + key + '</i>' : ''), () => stack.open(name))),
    button('SAVE AND LEAVE', () => { if (hooks.quit) hooks.quit(); stack.open('title'); }));
  return {
    el: s.el,
    open() {
      const run = hooks.getRun();
      if (!run) return;
      when.textContent = 'Night ' + dayOf(run.t) + (dayOf(run.t) > 7 ? ', ' : ' of 7, ') + clockText(run.t);
      tally.textContent = earned(run);
    },
  };
}
