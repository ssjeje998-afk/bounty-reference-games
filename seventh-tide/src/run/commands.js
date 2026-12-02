// Everything the hud and the keys can ask the rules to do.
import { newId } from '../world/dice.js';
import { dropAt } from '../gather/pickups.js';
import { feedLight as feed } from '../light/greatLight.js';
import { atHand, spendAtHand as takeAtHand } from '../inventory/store.js';
import { puntInReach } from '../punt/board.js';
import { caulk } from '../punt/stepPunt.js';
import { useSupply } from '../craft/supplies.js';

export { craft, canCraft, craftBlock, RECIPES, recipeById } from '../craft/book.js';
export { place, canPlace, placeBlock } from '../build/placement.js';
export { costOf } from '../build/cost.js';
export { PIECES, pieceById } from '../build/catalog.js';
export { repair, canRepair, worstTile } from '../build/repair.js';
export { eat, bestFood } from '../inventory/eat.js';
export { heal, bestCure, CURES } from '../inventory/heal.js';
export { boardPunt, leavePunt, puntInReach } from '../punt/board.js';
export { loadHold, unloadHold, loadAll } from '../punt/hold.js';
export { spearHeld, spearsOwned, nextSpear, SPEARS } from '../combat/spears.js';
export { throwBolas } from '../combat/bolas.js';
export { throwFire } from '../combat/firepot.js';
export { blowWhistle, whistleRest } from '../combat/whistle.js';
export { onWatch, namingReach } from '../build/towers.js';
export { stow, stowAll, fetchItem, atHome, atHand } from '../inventory/store.js';
export { toggleLamp, refuelLamp } from '../light/lampFuel.js';
export { lightBeacon } from '../light/beacons.js';
export { sleep } from '../body/sleep.js';
export { selectTool, toolsHeld, hasTool, TOOLS } from './tools.js';
export { wear, takeOff, wornIn, worn, wardrobe, GARMENTS, SLOTS_WORN } from '../inventory/wear.js';
export { pitchTile, canPitch } from '../build/pitchTile.js';
export { floatDecoy } from '../light/decoys.js';
export { throwSmoke } from '../combat/smoke.js';
export { storeRoom } from '../inventory/store.js';
export { supply } from '../craft/supplies.js';
export { postHand, handAt, hailHand } from '../hands/commands.js';
export { takeGift } from '../gifts/take.js';
export { feedFromBill, eatFromBill } from '../watch/act.js';
export { watchBill } from '../watch/bill.js';
export { keepOn } from '../goals/ending.js';

/** Feed the Hollin Light: the named fuel, or driftwood before tallow. */
export const feedLight = (run, item) => feed(run, item || (atHand(run, 'driftwood') ? 'driftwood' : 'tallow'));

/** One plank or a pot of pitch into the punt's hull. */
export const caulkPunt = (run) => puntInReach(run) && (useSupply(run, 'pitch') || takeAtHand(run, { plank: 1 })) && caulk(run, true);

/** Drop one belt slot at the feet. */
export function drop(run, slot) {
  const s = run.belt[slot];
  if (!s) return false;
  const p = run.player;
  dropAt(run, s.id, s.n, p.x + Math.sin(p.yaw) * 1.6, p.z + Math.cos(p.yaw) * 1.6);
  run.drops[run.drops.length - 1].held = run.t + 0.2;
  run.belt[slot] = null;
  newId(run);
  return true;
}

/** Wake up. */
export function wake(run) {
  if (run.player.pose !== 'sleep') return false;
  run.player.pose = 'idle';
  run.player.poseT = 0;
  return true;
}
