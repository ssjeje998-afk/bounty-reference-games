// Work at home, most needful first: stow, feed the Light, rope, raise the deck, mend, tools, defences, food.
import * as cmd from '../run/commands.js';
import { count } from '../inventory/belt.js';
import { dayOf } from '../clock/dayClock.js';
import { raisesLeft } from './wants.js';
import { raiseDeck, setDefences, mendLadder } from './buildList.js';

/** Do the next job that can be done, at most one that takes time. */
export function homeWork(run) {
  const p = run.player;
  cmd.stowAll(run);
  mendWorst(run);
  if (Math.hypot(p.x, p.z) < 4.5) while (run.light.fuel < 12 && cmd.atHand(run, 'driftwood') > 4 && cmd.feedLight(run, 'driftwood')) { /* feed it */ }
  if (run.making) return;
  if (mendLadder(run)) return;
  if (raisesLeft(run) > 0 && raiseDeck(run)) return;
  if (cmd.atHand(run, 'rope') < 4 + raisesLeft(run) * 2 && cmd.craft(run, 'rope')) return;
  if (makeTools(run)) return;
  if (raisesLeft(run) === 0 && setDefences(run)) return;
  if (count(run, 'broth') < 2 && cmd.atHand(run, 'driftwood') > 6 && cmd.craft(run, 'broth')) return;
  if (count(run, 'poultice') < 2) cmd.craft(run, 'poultice');
}

function mendWorst(run) {
  for (let k = 0; k < 3; k++) {
    const w = cmd.worstTile(run);
    if (!w || w.share > 0.8 || !cmd.repair(run, w.gx, w.gz)) return;
  }
}

function makeTools(run) {
  const day = dayOf(run.t);
  const g = run.gear;
  if (!g.boards && cmd.craft(run, 'boards')) return true;
  if (!g.oilskin && !g.waxcoat && cmd.craft(run, 'oilskin')) return true;
  if (!g.waxcoat && cmd.craft(run, 'waxcoat')) return true;
  if (!run.placed.bench && day > 2 && cmd.place(run, 'bench', 0, 1)) return true;
  if (!g.shield && day > 2 && cmd.craft(run, 'shield')) return true;
  if (!g.ironspear && cmd.craft(run, 'ironspear')) return true;
  if (!g.harpoon && g.ironspear && cmd.craft(run, 'harpoon')) return true;
  if (!g.plates && g.ironspear && cmd.atHand(run, 'rope') > 6 && cmd.craft(run, 'plates')) return true;
  return day > 1 && (!g.brand || run.player.brandFuel < 1) && cmd.atHand(run, 'tallow') > 1 && cmd.craft(run, 'brand');
}
