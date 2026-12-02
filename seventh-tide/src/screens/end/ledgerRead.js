// The nights of the run as the log prints them: the rules' own ledger, or until it is there, the books each dawn closed.
import { nightGrade } from '../../score/nightGrade.js';
import { highWater } from '../../tide/tideTable.js';
import { nightCounts } from '../../creatures/nightPlan.js';
import { DECK_Y, tileOf } from '../../build/grid.js';

export const NIGHTS = 7;
let ledger = null;
import('../../score/nightLedger.js').then((m) => { ledger = m.nightLedger; }, () => {});

const most = (o) => Object.entries(o || {}).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);

function fromBooks(run) {
  const t = tileOf(run, 0, 0);
  const deckNow = DECK_Y[t ? t.deck : 0];
  return Object.keys(run.stats.nights).map(Number).sort((a, b) => a - b).map((night) => {
    const s = run.stats.nights[night];
    const high = s.high ?? highWater(run, night);
    const deck = s.deck ?? deckNow;
    return {
      night, grade: nightGrade(s), high, deck, dry: deck - high, met: most(s.met && Object.keys(s.met).length ? s.met : nightCounts(run, night)),
      struck: s.struck || 0, damage: Math.round(s.damage || 0), lightHours: Math.round((s.lightHours || 0) * 10) / 10,
      dark: s.dark ?? null, hands: s.hands ?? null, orders: s.orders ?? null, gift: s.gift ?? null, closest: s.closest,
    };
  });
}

/** A row with every figure the drawing needs: where the ledger has null (a night an older save closed), the books say. */
function filled(run, r, books) {
  const b = books.find((x) => x.night === r.night) || {};
  const high = r.high ?? b.high;
  const deck = r.deck ?? b.deck;
  return { ...b, ...Object.fromEntries(Object.entries(r).filter(([, v]) => v !== null)), high, deck, dry: r.dry ?? deck - high, met: r.met && r.met.length ? r.met : b.met || [] };
}

/** logRead(run) -> the rows of the nights held, one to seven, in order. */
export function logRead(run) {
  const books = fromBooks(run);
  return (ledger ? ledger(run).map((r) => filled(run, r, books)) : books).filter((r) => r.night >= 1 && r.night <= NIGHTS);
}
