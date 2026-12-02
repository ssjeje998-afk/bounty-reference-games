// What the USE key will do right now: the nearest thing within arm's reach, named so the prompt can say it.
// Holding USE works at it stroke by stroke; every stroke is one unit gathered, cooked or hung.
import { BUILDABLE_PIECES, holdsFood } from '../build/buildablePieces.js';
import { COOK_SECONDS, cookOne, rawFoodOnBelt } from '../cook/cookOnTheFire.js';
import { DRYING_SECONDS, useRack } from '../cook/dryingRackPreservesFood.js';
import { playerIsAtTheFire } from '../fire/fireFuelAndRadius.js';
import { CHOP_SECONDS, chopStroke } from './chopTreesForWood.js';
import { FISHING_SECONDS, tryForFish } from './fishTheStream.js';
import { FORAGE_SECONDS, pickBerry, pullFiber } from './forageBerriesAndFiber.js';
import { FLINT_SECONDS, knockFlint } from './mineFlintFromScree.js';
import { emptySnare } from './snareCatchesSmallGame.js';
import { RESOURCE_NODES, gatherFromNode } from './gatherFromTheFarGrounds.js';
import { selectedItem } from '../inventory/beltOfSixSlots.js';
import { ITEM_KINDS } from '../inventory/itemKinds.js';

export function nearestThingToUse(world) {
  const player = world.player;
  let best = null;
  const offer = (kind, target, reach, label, seconds, stroke) => {
    const distance = Math.hypot(target.x - player.x, target.z - player.z);
    if (distance < reach && (!best || distance < best.distance)) best = { kind, target, distance, label, seconds, stroke, x: target.x, z: target.z };
  };
  const axe = ITEM_KINDS[selectedItem(world.belt)]?.chopsFaster ?? 1;
  for (const tree of world.trees) if (!tree.felled) offer('tree', tree, 1.9, axe > 1 ? 'CHOP WOOD (AXE)' : 'CHOP WOOD', CHOP_SECONDS / axe, chopStroke);
  for (const node of world.nodes) if (node.left > 0) offer('node', node, 1.9, RESOURCE_NODES[node.kind].label, RESOURCE_NODES[node.kind].seconds, gatherFromNode);
  for (const bush of world.bushes) if (bush.berries > 0) offer('bush', bush, 1.7, 'PICK BERRIES', FORAGE_SECONDS, pickBerry);
  for (const reed of world.reeds) if (reed.fiber > 0) offer('reed', reed, 1.7, 'PULL FIBER', FORAGE_SECONDS, pullFiber);
  for (const rock of world.rocks) if (rock.flint > 0) offer('rock', rock, 1.9, 'KNOCK FLINT', FLINT_SECONDS, knockFlint);
  for (const spot of world.fishing) offer('fish', spot, 2.8, 'FISH', FISHING_SECONDS, tryForFish);
  for (const piece of world.pieces) {
    if (holdsFood(piece)) {
      const ready = piece.hung.some((food) => food.dry >= DRYING_SECONDS);
      const label = ready ? (piece.kind === 'smokehouse' ? 'TAKE SMOKED FOOD' : 'TAKE DRIED FOOD') : rawFoodOnBelt(world.belt) ? (piece.kind === 'smokehouse' ? 'HANG FOOD TO SMOKE' : 'HANG FOOD TO DRY') : piece.hung.length ? `DRYING ${Math.round((piece.hung[0].dry / DRYING_SECONDS) * 100)}%` : piece.kind === 'smokehouse' ? 'SMOKEHOUSE: BRING RAW FOOD' : 'RACK: BRING RAW FOOD';
      offer('rack', piece, 1.8, label, 0.3, useRack);
    }
    if (BUILDABLE_PIECES[piece.kind].snares && piece.caught) offer('snare', piece, 1.6, 'TAKE THE CATCH', 0.3, emptySnare);
  }
  if (playerIsAtTheFire(world) && world.fire.lit && rawFoodOnBelt(world.belt)) {
    best = { kind: 'cook', target: world.fire, distance: 0, label: 'COOK ON THE FIRE', seconds: COOK_SECONDS, stroke: (w) => cookOne(w), x: world.fire.x, z: world.fire.z };
  }
  return best;
}

/** Called every step while USE is held: advances the stroke and lands it when its time is up. */
export function workAtIt(world, holding, dt) {
  const player = world.player;
  const thing = holding ? nearestThingToUse(world) : null;
  if (!thing) {
    player.work = null;
    return;
  }
  if (!player.work || player.work.target !== thing.target) player.work = { kind: thing.kind, target: thing.target, progress: 0, seconds: thing.seconds };
  player.facing = thing.distance > 0.05 ? Math.atan2(thing.z - player.z, thing.x - player.x) : player.facing;
  player.work.progress += dt;
  if (player.work.progress >= thing.seconds) {
    player.work.progress = 0;
    const result = thing.stroke(world, thing.target);
    if (!result.ok) {
      world.floats.push({ text: result.why, x: player.x, z: player.z, age: 0, colour: '#ff9c7a' });
      world.sounds.push('no');
      player.work = null;
    }
  }
}
