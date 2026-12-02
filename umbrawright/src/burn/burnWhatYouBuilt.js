// WOOD IS ONE RESOURCE WITH THREE USES: fuel, walls and tools. When the fire is dying at night you can feed it
// what you built: pull down the wall beside you, or snap your spear over your knee. You get exactly the seconds
// of light its wood is worth, and you lose what it was doing for you.
import { BUILDABLE_PIECES, SECONDS_OF_LIGHT_PER_WOOD, secondsOfLightIn } from '../build/buildablePieces.js';
import { nameOfPiece } from '../build/everythingBuiltCastsAShadow.js';
import { addFuel, playerIsAtTheFire } from '../fire/fireFuelAndRadius.js';
import { selectedItem, takeFromBelt } from '../inventory/beltOfSixSlots.js';
import { ITEM_KINDS } from '../inventory/itemKinds.js';
import { RECIPES } from '../craft/recipes.js';

export function burnChoiceFor(world) {
  if (!world.fire.lit) return null;
  const player = world.player;
  let best = null;
  let bestDistance = REACH_TO_PULL_DOWN;
  for (const piece of world.pieces) {
    const distance = Math.hypot(piece.x - player.x, piece.z - player.z);
    if (distance < bestDistance && secondsOfLightIn(piece.kind) > 0) {
      best = piece;
      bestDistance = distance;
    }
  }
  if (best) {
    const seconds = secondsOfLightIn(best.kind);
    return { what: 'piece', piece: best, seconds, label: `BURN THE ${nameOfPiece(world, best)}: +${seconds} s OF LIGHT`, x: best.x, z: best.z };
  }
  const held = selectedItem(world.belt);
  if (playerIsAtTheFire(world) && TOOL_WOOD[held]) {
    const seconds = Math.round(TOOL_WOOD[held] * SECONDS_OF_LIGHT_PER_WOOD);
    return { what: 'tool', item: held, seconds, label: `BURN YOUR ${ITEM_KINDS[held].name}: +${seconds} s OF LIGHT`, x: world.fire.x, z: world.fire.z };
  }
  return null;
}

export const REACH_TO_PULL_DOWN = 2.3;
/** The wood that went into each tool, and so what it gives back as fuel. */
export const TOOL_WOOD = Object.fromEntries(RECIPES.filter((recipe) => recipe.makes && ITEM_KINDS[recipe.makes].tool && recipe.cost.wood).map((recipe) => [recipe.makes, recipe.cost.wood]));

export function burnIt(world, choice = burnChoiceFor(world)) {
  if (!choice) return false;
  if (choice.what === 'piece') {
    const piece = choice.piece;
    world.pieces.splice(world.pieces.indexOf(piece), 1);
    world.embers.push({ fromX: piece.x, fromZ: piece.z, age: 0, kind: piece.kind });
    addFuel(world, choice.seconds, `${BUILDABLE_PIECES[piece.kind].name} BURNED`);
    world.stats.piecesBurned += 1;
  } else {
    takeFromBelt(world.belt, choice.item, 1);
    addFuel(world, choice.seconds, `${ITEM_KINDS[choice.item].name} BURNED`);
    world.stats.toolsBurned += 1;
  }
  world.stats.secondsBought += choice.seconds;
  return true;
}
