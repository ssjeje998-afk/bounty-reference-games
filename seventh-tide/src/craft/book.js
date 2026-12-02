// The recipe book: every tool, garment and meal, what it costs, and the danger it answers.
import { rope } from './recipes/rope.js';
import { brand } from './recipes/brand.js';
import { ironspear } from './recipes/ironspear.js';
import { harpoon } from './recipes/harpoon.js';
import { boards } from './recipes/boards.js';
import { oilskin } from './recipes/oilskin.js';
import { lens } from './recipes/lens.js';
import { sled } from './recipes/sled.js';
import { staff } from './recipes/staff.js';
import { broth } from './recipes/broth.js';
import { smoked } from './recipes/smoked.js';
import { poultice } from './recipes/poultice.js';
import { render } from './recipes/render.js';
import { plates } from './recipes/plates.js';
import { sling } from './recipes/sling.js';
import { gaff } from './recipes/gaff.js';
import { smokepot } from './recipes/smokepot.js';
import { corkvest } from './recipes/corkvest.js';
import { eelboots } from './recipes/eelboots.js';
import { gloves } from './recipes/gloves.js';
import { mantle } from './recipes/mantle.js';
import { shield } from './recipes/shield.js';
import { wick } from './recipes/wick.js';
import { spyglass } from './recipes/spyglass.js';
import { pitch } from './recipes/pitch.js';
import { decoy } from './recipes/decoy.js';
import { kalesoup } from './recipes/kalesoup.js';
import { crabcake } from './recipes/crabcake.js';
import { saltfish } from './recipes/saltfish.js';
import { eggpan } from './recipes/eggpan.js';
import { toddy } from './recipes/toddy.js';
import { oil } from './recipes/oil.js';
import { plank } from './recipes/plank.js';
import { netting } from './recipes/netting.js';
import { hook } from './recipes/hook.js';
import { bandage } from './recipes/bandage.js';
import { salve } from './recipes/salve.js';
import { tea } from './recipes/tea.js';
import { stew } from './recipes/stew.js';
import { hardtack } from './recipes/hardtack.js';
import { brine } from './recipes/brine.js';
import { antlerspear } from './recipes/antlerspear.js';
import { bolas } from './recipes/bolas.js';
import { firepot } from './recipes/firepot.js';
import { whistle } from './recipes/whistle.js';
import { twinlamp } from './recipes/twinlamp.js';
import { hood } from './recipes/hood.js';
import { waxcoat } from './recipes/waxcoat.js';
import { SWAPS } from './recipes/swaps.js';
import { KITCHEN } from './recipes/kitchen.js';
import { haveAtHand, spendAtHand } from '../inventory/store.js';
import { fixtureNear } from '../build/fixtureNear.js';
import { fireNear } from '../light/fireNear.js';
import { push } from '../run/events.js';

export const RECIPES = [
  rope, brand, ironspear, antlerspear, harpoon, gaff, sling, bolas, firepot, smokepot, whistle,
  boards, eelboots, oilskin, waxcoat, corkvest, plates, mantle, hood, gloves, shield,
  lens, twinlamp, wick, staff, sled, spyglass, decoy, pitch,
  plank, netting, hook, oil, render, brine, bandage, poultice, salve,
  broth, kalesoup, stew, crabcake, eggpan, hardtack, tea, toddy, saltfish, smoked,
  ...SWAPS, ...KITCHEN,
];
export const recipeById = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

const litStove = (run) => {
  const s = fixtureNear(run, 'stove', 5);
  return !!s && s.tile.fuel > 0;
};

/** What stands in the way of a recipe, or null. */
export function craftBlock(run, id) {
  const r = recipeById[id];
  if (!r) return 'unknown recipe';
  const p = run.player;
  const gear = r.makes.gear;
  if (gear && run.gear[gear] && !(gear === 'brand' && p.brandFuel < 2)) return 'you have one';
  if (run.making) return 'your hands are busy';
  if (p.depth > 0.8) return 'not in deep water';
  if (r.bench && !fixtureNear(run, 'bench', 4)) return 'needs a bench';
  if (r.near === 'smokerack' && !fixtureNear(run, 'smokerack', 4)) return 'needs a smoke rack';
  if (r.near === 'stove' && !litStove(run)) return 'needs a stove';
  if (r.near === 'fire' && !fireNear(run, p.x, p.z, 8)) return 'needs a fire';
  if (!haveAtHand(run, r.needs)) return 'missing materials';
  return null;
}

export const canCraft = (run, id) => craftBlock(run, id) === null;

/** Spend the materials and start the work. */
export function craft(run, id) {
  if (!canCraft(run, id)) return false;
  const r = recipeById[id];
  spendAtHand(run, r.needs);
  run.making = { id, t: 0, dur: r.secs };
  push(run, { type: 'making', id });
  return true;
}
