// SPEND ONE RESOURCE TO SAVE ANOTHER. Whenever something scarce has two uses right now, this file works out both,
// with the exact effect of each, and the HUD shows them as a panel: [Z] does one, [X] does the other.
//   LAST LOGS:  [Z] feed the fire (+13 s of light a log)  or  [X] the thing those logs would build that answers
//               tonight's danger (a lantern post in the open lane, spikes before the brunt, a torch for the stilt).
//   NO WOOD:    [Z] burn the wall beside you (+40 s, and nothing stops claws there)  or  [X] burn your spear
//               (+27 s, and nothing breaks a lunge).
// Both keys really do it: the actions below are the same rule functions the rest of the game uses.
import { BUILDABLE_PIECES, SECONDS_OF_LIGHT_PER_WOOD, secondsOfLightIn } from '../build/buildablePieces.js';
import { nameOfPiece } from '../build/everythingBuiltCastsAShadow.js';
import { newPiece } from '../build/placeOnGridWithShadowPreview.js';
import { REACH_TO_PULL_DOWN, TOOL_WOOD, burnIt } from '../burn/burnWhatYouBuilt.js';
import { RECIPES } from '../craft/recipes.js';
import { makeRecipe } from '../craft/craftFromTheBelt.js';
import { addFuel, fireRadius } from '../fire/fireFuelAndRadius.js';
import { canPay, countOf, pay, takeFromBelt } from '../inventory/beltOfSixSlots.js';

export const LAST_LOGS = 3;
export const FIRE_IS_LOW_BELOW = 45;

/** The choice on offer this moment, or null. Each side: { label, effect, cost, ok, act }. */
export function choiceNow(world) {
  if (world.over || world.placing || !world.fire.lit || world.light.darkness < 0.3) return null;
  const wood = countOf(world.belt, 'wood');
  if (wood >= 1 && wood <= LAST_LOGS) return lastLogs(world, wood);
  if (wood === 0 && world.fire.fuel < FIRE_IS_LOW_BELOW) return burnSomething(world);
  return null;
}

/** Runs one side of the current choice; returns false (and says why) when there is none or it cannot be done. */
export function takeChoice(world, side) {
  const choice = choiceNow(world);
  if (!choice) return false;
  const option = choice[side];
  if (!option.ok) {
    world.sounds.push('no');
    world.floats.push({ text: option.why ?? 'NOT NOW', x: world.player.x, z: world.player.z, age: 0, colour: '#ff9c7a' });
    return false;
  }
  option.act();
  world.stats.choicesMade = (world.stats.choicesMade ?? 0) + 1;
  return true;
}

function inTheFirelight(world) {
  return Math.hypot(world.player.x - world.fire.x, world.player.z - world.fire.z) < Math.max(2.4, fireRadius(world));
}

function lastLogs(world, wood) {
  const seconds = Math.round(wood * SECONDS_OF_LIGHT_PER_WOOD);
  const feed = {
    label: 'FEED THE FIRE',
    effect: `+${seconds} s OF LIGHT`,
    ok: inTheFirelight(world),
    why: 'STAND IN THE FIRELIGHT TO THROW THEM IN',
    act() {
      takeFromBelt(world.belt, 'wood', wood);
      world.embers.push({ fromX: world.player.x, fromZ: world.player.z, age: 0, kind: 'woodpile' });
      addFuel(world, seconds, `${wood} WOOD`);
      world.stats.woodBurned += wood;
    },
  };
  const other = otherUseForWood(world);
  if (!other) return null;
  // Each side names what the other would have bought: that is the price.
  feed.cost = other.foregone;
  other.cost = 'THE FIRE GETS NOTHING';
  return { title: wood === 1 ? 'LAST LOG' : `LAST ${wood} LOGS`, sub: 'ONE USE ONLY', z: feed, x: other };
}

/** What the same logs would build that answers the danger on screen: the first of these that the belt can pay for. */
function otherUseForWood(world) {
  const has = (kind) => world.creatures.some((creature) => creature.kind === kind && !creature.gone);
  const lane = (world.lanesNow ?? [])[0];
  if (lane && canPay(world.belt, BUILDABLE_PIECES.lantern.cost)) {
    const spot = { x: (lane.innerX * 2 + lane.outerX) / 3, z: (lane.innerZ * 2 + lane.outerZ) / 3 };
    return {
      label: 'LANTERN POST',
      effect: `LIGHTS THE ${lane.from} LANE`,
      foregone: 'THE LANE STAYS OPEN',
      ok: true,
      act: () => standItUp(world, 'lantern', spot.x, spot.z, 0),
    };
  }
  const brunt = world.creatures.find((creature) => creature.kind === 'brunt' && !creature.gone && !creature.retreating);
  if (brunt && canPay(world.belt, BUILDABLE_PIECES.spikes.cost)) {
    const guard = brunt.target ?? world.fire;
    const away = Math.atan2(brunt.z - guard.z, brunt.x - guard.x);
    return {
      label: 'SPIKE FENCE',
      effect: 'STOPS THE BRUNT WHERE IT COMES',
      foregone: 'THE BRUNT KEEPS COMING',
      ok: true,
      act: () => standItUp(world, 'spikes', guard.x + Math.cos(away) * 1.6, guard.z + Math.sin(away) * 1.6, Math.round((away + Math.PI / 2) / (Math.PI / 4))),
    };
  }
  const make = (key, effect, foregone) => {
    const recipe = RECIPES.find((one) => one.key === key);
    return { label: `MAKE A ${recipe.name}`, effect, foregone, ok: true, act: () => makeRecipe(world, recipe) };
  };
  if (has('stilt') && countOf(world.belt, 'torch') === 0 && canPay(world.belt, RECIPES.find((recipe) => recipe.key === 'torch').cost)) return make('torch', 'TURNS THE STILT AT THE EDGE', 'THE STILT STAYS AT THE EDGE');
  if (countOf(world.belt, 'spear') === 0 && canPay(world.belt, RECIPES.find((recipe) => recipe.key === 'spear').cost)) return make('spear', 'BREAKS THE NEXT LUNGE', 'NOTHING BREAKS A LUNGE');
  return null;
}

function standItUp(world, kind, x, z, rot) {
  pay(world.belt, BUILDABLE_PIECES[kind].cost);
  world.pieces.push(newPiece(kind, Math.round(x * 2) / 2, Math.round(z * 2) / 2, ((rot % 4) + 4) % 4, world.time));
  world.stats.piecesBuilt += 1;
  world.sounds.push('build');
  world.puffs.push({ kind: 'dust', x, z, y: 0.2, age: 0 });
  world.floats.push({ text: `${BUILDABLE_PIECES[kind].name} BUILT`, x, z, age: 0, colour: '#ffe2a0', big: true });
}

/** What you lose with each thing you could burn: the other half of the price. */
export const WHAT_IT_WAS_DOING = {
  wall: 'NOTHING STOPS CLAWS THERE',
  roof: 'RAIN IS BACK ON THE FIRE',
  rack: 'FOOD NO LONGER KEEPS',
  lantern: 'ITS LANE GOES DARK',
  spikes: 'THE BRUNT WALKS IN',
  woodpile: 'YOUR LAST STORE OF FUEL',
  snare: 'THE PILFER GOES FREE',
  spear: 'NOTHING BREAKS A LUNGE',
  torch: 'NOTHING TURNS THE STILT',
};

function burnSomething(world) {
  const player = world.player;
  const options = [];
  const near = world.pieces
    .filter((piece) => secondsOfLightIn(piece.kind) > 0 && Math.hypot(piece.x - player.x, piece.z - player.z) < REACH_TO_PULL_DOWN)
    .sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z));
  for (const piece of near.slice(0, 2)) {
    const seconds = secondsOfLightIn(piece.kind);
    options.push({
      label: `BURN THE ${nameOfPiece(world, piece)}`,
      effect: `+${seconds} s OF LIGHT`,
      cost: WHAT_IT_WAS_DOING[piece.kind],
      ok: true,
      act: () => burnIt(world, { what: 'piece', piece, seconds }),
    });
  }
  for (const item of Object.keys(TOOL_WOOD)) {
    if (countOf(world.belt, item) === 0) continue;
    const seconds = Math.round(TOOL_WOOD[item] * SECONDS_OF_LIGHT_PER_WOOD);
    options.push({
      label: `BURN YOUR ${item.toUpperCase()}`,
      effect: `+${seconds} s OF LIGHT`,
      cost: WHAT_IT_WAS_DOING[item],
      ok: inTheFirelight(world),
      why: 'STAND IN THE FIRELIGHT TO BURN IT',
      act: () => burnIt(world, { what: 'tool', item, seconds }),
    });
  }
  if (options.length < 2) return null;
  return { title: `FIRE DIES IN ${Math.ceil(world.fire.fuel)} s`, sub: 'NO WOOD LEFT', z: options[0], x: options[1] };
}
