// The end of a run: the light held, or what took the keeper and what would have saved them; and the log of the seven tides.
import { make, hang } from '../../hud/dom/make.js';
import { seal } from '../../hud/dom/seal.js';
import { sheet } from '../frame/sheet.js';
import { button } from '../frame/button.js';
import { finalRead } from './finalRead.js';
import { logRead } from './ledgerRead.js';
import { logDrawing } from './logDrawing.js';

const figure = ([n, w]) => '<div class="figure"><b class="figure-n">' + n + '</b><span class="figure-w">' + w + '</span></div>';

export function createEnd({ hooks, stack }) {
  const s = sheet('end', { title: '', seed: 111, w: 716, h: 776 });
  const page = make('div', 'end');
  const row = make('div', 'end-row');
  hang(s.body, page, row);
  return {
    el: s.el,
    open(data) {
      const run = hooks.getRun();
      const f = finalRead(run, data);
      page.className = 'end ' + (f.won ? 'won' : 'lost');
      page.innerHTML = '<div class="end-head">' + seal(f.grade, 96, 9) + '<div><h2>' + (f.won ? 'THE LIGHT HELD' : 'THE TIDE TOOK YOU') + '</h2><p class="end-sub"><b>' + f.rank + '.</b> ' + f.cause + '</p></div></div>'
        + (!f.won && f.hint ? '<p class="end-hint"><b>WHAT WOULD HAVE SAVED YOU</b>' + f.hint + '</p>' : '')
        + '<div class="end-logbox"><b class="end-logname">THE LOG OF THE SEVEN TIDES</b>' + logDrawing(logRead(run), { won: f.won }) + '</div>'
        + '<div class="end-figs">' + f.figures.map(figure).join('') + '</div>' + f.notches;
      row.replaceChildren(button('NEW RUN', () => hooks.newRun(run.mode), 'big'), ...(f.won && hooks.endless ? [button('KEEP THE LIGHT', () => hooks.endless(), 'big')] : []), button('TITLE', () => { if (hooks.quit) hooks.quit(); stack.open('title'); }));
    },
  };
}
