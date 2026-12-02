// The dawn report: what the night cost, what the wrack line brought, the gift it earned, and what tonight brings.
import { make, hang } from '../../hud/dom/make.js';
import { seal } from '../../hud/dom/seal.js';
import { sheet } from '../frame/sheet.js';
import { button } from '../frame/button.js';
import { dawnReport } from '../../score/dawnReport.js';
import { dayOf } from '../../clock/dayClock.js';
import { deckTop } from '../../hud/read/deckRead.js';
import { reportRead } from './reportRead.js';
import { nextNight } from './nextNight.js';
import { giftCards } from './giftCards.js';

export function createDawn({ hooks, stack }) {
  const s = sheet('dawn', { title: 'DAWN', seed: 101, w: 720, h: 740 });
  const page = make('div', 'dawn');
  const go = button('TO THE FLATS', () => { stack.close(); if (hooks.resume) hooks.resume(); }, 'big');
  const cards = giftCards(take);
  hang(s.body, page, cards.el, go);

  /** Take a gift; a gift the rules will not give is not waited for. */
  function take(g) {
    const run = hooks.getRun();
    const given = hooks.act('takeGift', g.id);
    cards.draw(given ? run : null);
    offer(given ? g : null);
  }

  /** Put the page in its choosing dress while a gift is still to be taken. */
  function offer(taken) {
    s.el.classList.toggle('choosing', cards.pending);
    go.classList.toggle('off', cards.pending);
    const line = page.querySelector('.dawn-gift');
    if (line && taken) line.innerHTML = '<b>YOUR GIFT</b> ' + taken.name + ': ' + taken.does;
  }

  return {
    el: s.el,
    holds: () => cards.pending,
    key: (e) => cards.key(e),
    open(data) {
      const run = hooks.getRun();
      const night = data && data.night ? data.night : Math.max(1, dayOf(run.t) - 1);
      const raw = data && data.report ? data.report : dawnReport(run, night);
      const r = reportRead(raw);
      s.title.textContent = 'NIGHT ' + night + ' HELD';
      page.innerHTML = '<div class="dawn-grade">' + seal(r.grade, 172, 7) + '</div><div class="dawn-figs">'
        + r.figures.map(([n, w]) => '<div class="figure"><b class="figure-n">' + n + '</b><span class="figure-w">' + w + '</span></div>').join('') + '</div>'
        + '<div class="dawn-lines">' + r.lines.map(([h, t], i) => '<p' + (i ? ' class="dawn-gift"' : '') + '><b>' + h + '</b> ' + t + '</p>').join('') + '</div>'
        + '<div class="dawn-next">' + nextNight(raw.next, deckTop(run)) + '</div>';
      cards.draw(run);
      offer(null);
    },
  };
}
