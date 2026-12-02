// The screenshot scenes (index.html#shot=name). Each one grows a real world from a fixed seed, puts real pieces,
// creatures, weather and belt items into it with the game's own functions, lets the real light, warning, choice,
// forecast and camera code read that state, and then holds it still. Nothing in a picture is painted on: every
// panel, label and number is drawn by the same HUD code from the same world object the game steps.
import { newPiece, startPlacing } from '../build/placeOnGridWithShadowPreview.js';
import { stepCamera } from '../camera/cameraPullsBackToShowTheDanger.js';
import { newCreature } from '../creatures/creatureKinds.js';
import { hitLanded, pickedUp } from '../feel/hitsAndPickupsReadInstantly.js';
import { setTimeOfDay } from '../daynight/duskCountdownAndLongShadows.js';
import { addToBelt } from '../inventory/beltOfSixSlots.js';
import { refreshLight, shadowLanes } from '../light/fireLightIsTheSafeGround.js';
import { readTheDark } from '../threat/eyesInTheDarkWarnBeforeArrival.js';
import { startFront } from '../weather/weatherFrontsByDay.js';
import { newWorldFromSeed } from '../world/newWorldFromSeed.js';

export function stageScene(name) {
  const scene = SCENES[name] ?? SCENES.cover;
  const world = newWorldFromSeed(20261130);
  clearTheCamp(world);
  scene.set(world);
  settle(world);
  return { world, time: scene.time ?? 3.2, screen: scene.screen ?? 'play' };
}

export function isStagedScene(name) {
  return Object.hasOwn(SCENES, name);
}

/** The staged camps need the ground round the fire free of the seed's lone pines and bushes. */
function clearTheCamp(world) {
  world.trees = world.trees.filter((tree) => Math.hypot(tree.x, tree.z) > 11.5 || (tree.z < -9 && Math.abs(tree.x) > 5));
  world.trees = world.trees.filter((tree) => !(tree.z > 4 && Math.abs(tree.x - 2) < 9));
  world.bushes = world.bushes.filter((bush) => Math.hypot(bush.x, bush.z) > 7);
  world.reeds = world.reeds.filter((reed) => Math.hypot(reed.x, reed.z) > 9);
}

function settle(world) {
  refreshLight(world);
  world.lanesNow = shadowLanes(world);
  readTheDark(world);
  for (let i = 0; i < 90; i += 1) stepCamera(world, 0.1);
}

function fill(world, items) {
  for (const [item, count] of items) addToBelt(world.belt, item, count);
}

function creature(world, kind, x, z, pack, more = {}) {
  const made = newCreature(kind, x, z, pack);
  made.facing = Math.atan2(world.player.z - z, world.player.x - x);
  Object.assign(made, more);
  world.creatures.push(made);
  return made;
}

function rackWithFish(world, x, z, rot, dryness) {
  const rack = newPiece('rack', x, z, rot, -10);
  rack.hung = dryness.map((dry) => ({ item: 'rawFish', dry }));
  world.pieces.push(rack);
}

function weather(world, kind, windAngle, next, inSeconds) {
  startFront(world, kind, true, windAngle);
  world.weather.wind = { dx: Math.cos(windAngle), dz: Math.sin(windAngle), strength: world.weather.wind.strength };
  world.weather.next = next;
  world.weather.untilNext = inSeconds;
}

/** A camp two days old: the wall that opened the lane, a wall to the north, a roofed lean-to, rack, woodpile, lantern, snare. */
function standTheCamp(world) {
  const laneWall = newPiece('wall', 2.0, 2.5, 3, -10);
  const north = newPiece('wall', -0.5, -3.9, 0, -10);
  const lantern = newPiece('lantern', 5.2, -2.4, 0, -10);
  world.pieces.push(laneWall, north, newPiece('roof', -3.9, -2.4, 0, -10), newPiece('woodpile', 1.7, -3.6, 0, -10), lantern, newPiece('snare', -1.9, 3.6, 0, -10));
  rackWithFish(world, 3.6, -3.0, 0, [45, 30, 8]);
  return { laneWall, north, lantern };
}

/** The cover's camp, laid out so the fire, the lane wall and everything gathered and built stand clear of one another. */
function standTheCoverCamp(world) {
  const laneWall = newPiece('wall', 1.8, 2.4, 3, -10);
  const north = newPiece('wall', -0.1, -3.8, 2, -10);
  const lantern = newPiece('lantern', -2.7, 4.8, 0, -10);
  world.pieces.push(laneWall, north, newPiece('roof', -3.6, 1.6, 0, -10), newPiece('woodpile', -0.3, 5.6, 0, -10), lantern, newPiece('mirror', -1.3, 3.4, 0, -10), newPiece('snare', 1.0, 5.4, 0, -10));
  rackWithFish(world, 3.1, -2.2, 0, [45, 30, 8]);
  return { laneWall, north, lantern };
}

const SCENES = {
  // NIGHT 2 OF 7: the wall that keeps the claws off has opened a shadow lane to the south-east, and a pack is
  // pouring down it. You have just landed a clean spear thrust on the first of them. A stilt waits at the west
  // edge; a brunt is breaking the north wall. Three logs left: feed the fire, or light the lane?
  cover: {
    time: 3.2,
    set(world) {
      setTimeOfDay(world, 1, 0.76);
      world.night = { index: 1, waves: [], began: world.time - 20, active: true };
      weather(world, 'wind', 0, { kind: 'rain', windAngle: 0.3 }, 40);
      world.weather.wind.strength = 0.5;
      world.fire.lit = true;
      world.fire.fuel = 58;
      const camp = standTheCoverCamp(world);
      camp.north.wobble = 1;
      camp.north.strength = 66;
      // You stand on the lit side of the lane, by its mouth, and thrust across into it.
      Object.assign(world.player, { x: 5.0, z: 2.9, health: 82, hunger: 64, warmth: 71, thrust: 0.2 });
      fill(world, [['wood', 3], ['berries', 5], ['flint', 2], ['rawFish', 2], ['spear', 1], ['torch', 1]]);
      world.belt.selected = 4;
      const struck = creature(world, 'runner', 3.9, 4.9, 3, { stride: 0.4, flinch: 1, inLane: true });
      world.player.facing = Math.atan2(struck.z - world.player.z, struck.x - world.player.x);
      creature(world, 'runner', 5.7, 4.9, 3, { stride: 1.3, inLane: true, facing: -2.6 });
      creature(world, 'runner', 3.3, 6.5, 3, { stride: 2.1, inLane: true, facing: -1.4 });
      creature(world, 'brunt', -1.9, -3.8, 2, { stride: 0.5, state: 'ramming', stateFor: 0.2, facing: -0.1, target: camp.north });
      // Lampeaters have found the open lantern post and are eating its circle small.
      camp.lantern.eaten = 0.42;
      creature(world, 'lampeater', camp.lantern.x - 0.2, camp.lantern.z + 0.3, 4, { stride: 1.1, doing: 'EATING YOUR LANTERN DIM', urgent: true, eta: 0, meal: camp.lantern });
      world.puffs.push({ kind: 'chips', x: camp.north.x, z: camp.north.z, y: 1.2, age: 0.12 });
      hitLanded(world, struck.x + 0.3, 0.85, struck.z - 0.4, 14, '#ffffff', 'CLEAN HIT');
      Object.assign(world.floats[world.floats.length - 1], { x: 8.0, z: 3.0, age: 0.3 });
      world.puffs[world.puffs.length - 1].age = 0.05;
      world.hitStop = 0;
      world.shake = 0;
      Object.assign(world.stats, { nights: 1, piecesBuilt: 7, lanesOpened: 3, woodChopped: 31, woodBurned: 9, creaturesDriven: 2, cleanHits: 3 });
      world.banner = { idea: true, age: 2, lasts: 7 };
      world.camera.frame = { distance: 10.6, rise: 0.52, pitch: 0.27, x: 1.2, z: 4.1, moonX: 46, moonY: 46, laneNameX: 0, laneNameY: 0 };
    },
  },
  // DAY 1 OF 7, afternoon: wood on your back from the pine you are felling, about to stand a wall north-west of
  // the fire, with tonight's shadow drawn before paying, and a pilfer eyeing the fish on the rack.
  day: {
    time: 1.4,
    set(world) {
      setTimeOfDay(world, 0, 0.432);
      weather(world, 'clear', Math.PI / 2 + 0.2, { kind: 'wind', windAngle: Math.PI }, 62);
      world.fire.lit = true;
      world.fire.fuel = 38;
      world.pieces.push(newPiece('wall', 2.9, 0.4, 2, -10), newPiece('woodpile', 1.0, 2.6, 0, -10), newPiece('snare', -2.4, 3.2, 0, -10), newPiece('spikes', 3.4, -2.6, 1, -10));
      rackWithFish(world, -3.6, 2.2, 0, [22, 6]);
      const pine = { x: -5.0, z: -2.4, height: 6.4, lean: 1.2, wood: 1, felled: false, shake: 0.5, regrowAt: 0 };
      world.trees.push(pine, { x: -6.6, z: -0.2, height: 5.2, lean: 2.2, wood: 0, felled: true, shake: 0, regrowAt: 9999 });
      Object.assign(world.player, { x: -1.1, z: -1.0, facing: Math.PI + 0.75, health: 96, hunger: 58, warmth: 88, moving: 0 });
      fill(world, [['wood', 9], ['fiber', 4], ['flint', 3], ['berries', 6], ['rawFish', 1], ['spear', 1]]);
      // The pouch after a morning's walk to the far grounds, and a fur cloak already on your back.
      fill(world, [['resin', 2], ['bark', 2], ['clay', 3], ['herbs', 3], ['quartz', 1], ['rope', 2], ['hide', 1], ['furCloak', 1]]);
      world.belt.selected = 0;
      startPlacing(world, 'wall');
      world.placing.rot = 3;
      world.craftOpen = true;
      // The strip is turned to its third page of six: walls of every height, a gate, the hearth, the watch.
      world.craftPage = 2;
      pickedUp(world, 'wood', pine.x, pine.z, '#ffd08a', 3).age = 0.2;
      creature(world, 'pilfer', -4.6, 3.9, 1, { stride: 0.4, facing: -0.9 });
      Object.assign(world.stats, { woodChopped: 14, piecesBuilt: 5, lanesOpened: 1 });
      world.banner = { text: 'DAY 1 OF 7: GATHER, CRAFT, BUILD', sub: 'THE GROUND SHOWS THE SHADOW A PIECE WILL CAST TONIGHT, BEFORE YOU PAY FOR IT', age: 2, lasts: 9 };
      world.camera.frame = { distance: 12.5, rise: 0.5, pitch: 0.34, x: -0.2, z: 0.6 };
    },
  },
  // NIGHT 5 OF 7 in a hard frost: three of the later eight at once, each beside the thing that answers it. A
  // scarecrow holds a stockstill to the south-east; you are turning a burning glass on a dimwalker in the dim
  // outer ring; a hoarbreath breathes frost from the north-west, and the hide and rope for a fur cloak are in
  // your pouch, with the strip open at the page it is on.
  later: {
    time: 2.3,
    set(world) {
      setTimeOfDay(world, 4, 0.8);
      world.night = { index: 4, waves: [], began: world.time - 30, active: true };
      weather(world, 'frost', Math.PI / 2 + 0.3, { kind: 'overcast', windAngle: Math.PI / 2 + 0.3 }, 31);
      world.fire.lit = true;
      world.fire.fuel = 70;
      world.pieces.push(newPiece('hearthring', 0, 0, 0, -10), newPiece('lenspost', 4.2, -2.6, 0, -10), newPiece('scarecrow', 5.0, 1.6, 0, -10), newPiece('watchplatform', 8.2, -5.4, 0, -10), newPiece('smudgepot', 1.4, -3.6, 0, -10), newPiece('spikes', -3.6, 4.4, 3, -10), newPiece('snareline', 1.0, 5.0, 0, -10));
      Object.assign(world.player, { x: -1.2, z: 0.9, health: 74, hunger: 61, warmth: 34 });
      fill(world, [['wood', 5], ['saltedFish', 3], ['trailCake', 2], ['poultice', 1], ['burningGlass', 1], ['rattle', 1]]);
      fill(world, [['hide', 2], ['rope', 2], ['resin', 3], ['herbs', 4], ['bone', 1], ['quartz', 1], ['hideBoots', 1]]);
      world.belt.selected = 4;
      const walker = creature(world, 'dimwalker', -6.8, 2.3, 9, { stride: 0.6, scorch: 1, flinch: 0.3, doing: 'BURNING IN YOUR BURNING GLASS', urgent: true, eta: 0 });
      world.player.facing = Math.atan2(walker.z - world.player.z, walker.x - world.player.x);
      creature(world, 'stockstill', 8.2, 2.6, 8, { frozen: true, heldFor: 3, doing: 'HELD BY YOUR SCARECROW', eta: 4 });
      creature(world, 'hoarbreath', -4.6, -6.2, 10, { stride: 0.4, breathing: true, breathed: 6, doing: 'BREATHING FROST ACROSS YOUR LIGHT', urgent: true, eta: 0 });
      world.puffs.push({ kind: 'steam', x: -2.9, z: -2.7, y: 1.1, age: 0.2 });
      world.craftOpen = true;
      world.craftPage = 4;
      Object.assign(world.stats, { nights: 4, piecesBuilt: 19, lanesOpened: 6, woodChopped: 88, woodBurned: 41, creaturesDriven: 17, stiltsTurned: 5, bruntsStopped: 3, cleanHits: 9 });
      world.banner = { text: 'NIGHT 5 OF 7, HARD FROST: EACH OF THEM HAS ONE ANSWER', sub: 'A SCARECROW HOLDS THE STOCKSTILL · A BURNING GLASS FOR THE DIMWALKER · A FUR CLOAK WOULD STOP THE FROST', age: 2, lasts: 9 };
      world.camera.frame = { distance: 13.6, rise: 0.56, pitch: 0.4, x: -0.4, z: 0.8, moonX: 60, moonY: 20 };
    },
  },
  // THE BESTIARY AND CODEX opened on night 4 of 7: all sixteen creatures, the ones out there tonight marked,
  // and the count of everything the game holds.
  notes: {
    time: 2.6,
    screen: 'notes',
    set(world) {
      setTimeOfDay(world, 3, 0.8);
      world.night = { index: 3, waves: [], began: world.time - 30, active: true };
      weather(world, 'clear', 0.4, { kind: 'wind', windAngle: 2.2 }, 33);
      world.fire.lit = true;
      world.fire.fuel = 74;
      const camp = standTheCamp(world);
      world.pieces.push(newPiece('spikes', -0.6, -5.4, 0, -10), newPiece('lantern', 3.2, 4.2, 0, -10));
      Object.assign(world.player, { x: -2.2, z: 1.6, facing: 2.6, health: 71, hunger: 52, warmth: 80 });
      fill(world, [['wood', 5], ['driedFood', 3], ['flint', 2], ['fiber', 2], ['spear', 1], ['torch', 1]]);
      world.belt.selected = 5;
      creature(world, 'stilt', -6.6, 3.0, 1, { stride: 0.8, turnedFor: 5 });
      creature(world, 'runner', 8.2, 6.4, 3, { stride: 0.4 });
      creature(world, 'runner', 9.0, 5.2, 3, { stride: 1.3 });
      creature(world, 'runner', 8.9, 7.4, 3, { stride: 2.1 });
      creature(world, 'brunt', -1.2, -7.4, 2, { stride: 0.5, retreating: true, spikedFor: 7, target: camp.north });
      creature(world, 'lampeater', 3.4, 4.0, 4, { doing: 'EATING YOUR LANTERN DIM', urgent: true });
      creature(world, 'grubble', -6.8, -5.2, 5, { under: true, doing: 'DIGGING TOWARD YOUR ROOF' });
      creature(world, 'hushwing', 9.5, -8.2, 6, { doing: 'PERCHED: CROSSES IN 4 s' });
      creature(world, 'liewood', -8.6, 4.4, 7, { doing: 'SITTING STILL: ONE LOG PILE TOO MANY' });
      creature(world, 'stockstill', 7.4, 9.6, 8, { doing: 'FROZEN WHILE YOU WATCH IT', frozen: true });
      creature(world, 'dimwalker', -4.2, 7.9, 9, { doing: 'WALKING YOUR DIM OUTER RING', urgent: true });
      creature(world, 'hoarbreath', -9.4, -1.2, 10, { doing: 'BREATHING FROST ACROSS YOUR LIGHT', urgent: true });
      creature(world, 'duskflock', 2.0, -5.0, 11, { doing: 'WHEELING OVERHEAD: EYES SHOW AT HALF THE DISTANCE', urgent: true, arrived: true });
      Object.assign(world.stats, { nights: 3, woodChopped: 64, woodBurned: 27, piecesBuilt: 11, piecesBurned: 1, secondsBought: 40, creaturesDriven: 9, stiltsTurned: 4, bruntsStopped: 2, lanesOpened: 5, choicesMade: 6, mealsEaten: 8 });
      world.camera.frame = { distance: 13, rise: 0.56, pitch: 0.4, x: 0.4, z: 0.6, moonX: 60, moonY: 20 };
    },
  },
};
