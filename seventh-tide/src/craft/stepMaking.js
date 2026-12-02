// Work in hand: a recipe takes its seconds, then the thing is yours.
import { recipeById } from './book.js';
import { add } from '../inventory/belt.js';
import { feed } from '../inventory/eat.js';
import { GARMENTS, wear } from '../inventory/wear.js';
import { dropAt } from '../gather/pickups.js';
import { push, note } from '../run/events.js';
import { tally } from '../score/nightStats.js';

/** Advance the work in hand. */
export function stepMaking(run, dt) {
  const m = run.making;
  if (!m) return;
  m.t += dt;
  if (m.t < m.dur) return;
  run.making = null;
  const r = recipeById[m.id];
  finish(run, r.makes);
  tally(run, 'crafted', 1);
  run.made[m.id] = (run.made[m.id] || 0) + 1;
  note(run, 'Made: ' + r.name + '.');
  push(run, { type: 'crafted', id: m.id, name: r.name });
}

function finish(run, makes) {
  const p = run.player;
  if (makes.item) {
    const got = add(run, makes.item, makes.n);
    if (got < makes.n) dropAt(run, makes.item, makes.n - got, p.x, p.z);
  } else if (makes.supply) run.supplies[makes.supply] = (run.supplies[makes.supply] || 0) + makes.n;
  else if (makes.meal) feed(run, makes.meal, 'meal');
  else giveGear(run, makes);
}

function giveGear(run, makes) {
  const p = run.player;
  run.gear[makes.gear] = true;
  const g = GARMENTS[makes.gear];
  if (g && !run.wear[g.slot]) wear(run, makes.gear);
  if (makes.gear === 'brand') { p.brandFuel = makes.hours; p.tool = 'brand'; }
  if (makes.gear === 'ironspear') run.spear = 'iron';
  if (makes.gear === 'antlerspear') run.spear = 'antler';
  if (['harpoon', 'gaff', 'sling', 'whistle'].includes(makes.gear)) p.tool = makes.gear;
}
