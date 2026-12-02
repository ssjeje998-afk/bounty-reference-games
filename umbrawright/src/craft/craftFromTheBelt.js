// Crafting spends what is on the belt. Tools go straight to a belt slot; buildable pieces go into your arms and
// start placing mode, where you see the shadow before you pay.
import { startPlacing } from '../build/placeOnGridWithShadowPreview.js';
import { addToBelt, canPay, countOf, hasRoomFor, pay } from '../inventory/beltOfSixSlots.js';
import { ITEM_KINDS } from '../inventory/itemKinds.js';
import { addFuel, playerIsAtTheFire } from '../fire/fireFuelAndRadius.js';
import { noteCrafted } from '../score/nightsSurvived.js';
import { RECIPE_PAGES } from './recipes.js';

/** A number key on the open strip: the card at that place on the page showing. */
export function craftRecipe(world, index) {
  const recipe = RECIPE_PAGES[world.craftPage ?? 0].recipes[index];
  if (!recipe) return { ok: false, why: '' };
  return makeRecipe(world, recipe);
}

export function makeRecipe(world, recipe) {
  if (!canPay(world.belt, recipe.cost)) return refuse(world, `NOT ENOUGH FOR ${recipe.name}`);
  if (recipe.atFire && (!playerIsAtTheFire(world) || !world.fire.lit)) return refuse(world, `${recipe.name}: STAND AT A LIT FIRE`);
  if (recipe.builds) {
    // The list stays open beside the piece, so another number swaps what you are holding.
    startPlacing(world, recipe.builds);
    return { ok: true };
  }
  if (recipe.smokes) {
    // A smudge is made on the fire itself: reeds on the flames, thirty seconds of thick smoke.
    pay(world.belt, recipe.cost);
    noteCrafted(world, recipe.key);
    world.smokeFor = recipe.smokes;
    world.fire.flare = 1;
    world.stats.smudgesBurned = (world.stats.smudgesBurned ?? 0) + 1;
    world.sounds.push('craft');
    world.floats.push({ text: `SMOKE FOR ${recipe.smokes} s: NOTHING FLIES THROUGH IT`, x: world.player.x, z: world.player.z, age: 0, colour: '#ffe2a0', big: true });
    return { ok: true };
  }
  if (recipe.fuels) {
    // Peat banked on the fire: slow fuel that spends no wood.
    pay(world.belt, recipe.cost);
    noteCrafted(world, recipe.key);
    addFuel(world, recipe.fuels, 'PEAT');
    return { ok: true };
  }
  // Paying may free the slot the tool needs, so check room after imagining the payment.
  const made = ITEM_KINDS[recipe.makes];
  if (made.worn && countOf(world.belt, recipe.makes) > 0) return refuse(world, `YOU ALREADY WEAR A ${recipe.name}`);
  if (!hasRoomFor(world.belt, recipe.makes) && !(paymentFreesASlot(world.belt, recipe.cost) && !made.pouch)) return refuse(world, made.pouch ? `POUCH HOLDS NO MORE ${made.name}` : 'BELT FULL');
  pay(world.belt, recipe.cost);
  addToBelt(world.belt, recipe.makes, recipe.count ?? 1);
  noteCrafted(world, recipe.key);
  if (recipe.makes === 'saltedFish') world.stats.foodPreserved += 1;
  world.sounds.push('craft');
  world.floats.push({ text: made.worn ? `NOW WEARING: ${recipe.name}` : `MADE ${(recipe.count ?? 1) > 1 ? recipe.count : 'A'} ${recipe.name}`, item: recipe.makes, x: world.player.x, z: world.player.z, age: 0, colour: '#ffe2a0' });
  return { ok: true };
}

export function canCraft(world, recipe) {
  return canPay(world.belt, recipe.cost);
}

function paymentFreesASlot(belt, cost) {
  return belt.slots.some((slot) => slot && cost[slot.item] !== undefined && slot.count <= cost[slot.item]);
}

function refuse(world, why) {
  world.sounds.push('no');
  world.floats.push({ text: why, x: world.player.x, z: world.player.z, age: 0, colour: '#ff9c7a' });
  return { ok: false, why };
}
