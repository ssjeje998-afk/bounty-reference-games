// One step of the whole game, in the order that makes the rules agree: the clock and weather move, the light is
// worked out once, then the player, the fire, the creatures and the needs all read that same light.
import { heldByHitStop } from '../feel/hitsAndPickupsReadInstantly.js';
import { burnChoiceFor, burnIt } from '../burn/burnWhatYouBuilt.js';
import { takeChoice } from '../choice/scarceThingWithTwoUses.js';
import { RUN_NIGHTS, runIsWon } from '../run/sevenNightsToTheLongestNight.js';
import { aimThePiece, confirmPlacing, turnThePiece } from '../build/placeOnGridWithShadowPreview.js';
import { stepCreatures } from '../creatures/stepCreatures.js';
import { sendPilfersByDay, sendTheNightWaves, wavesForNight } from '../creatures/spawnFromTheTreelineAtNight.js';
import { readTheDark } from '../threat/eyesInTheDarkWarnBeforeArrival.js';
import { stepCamera } from '../camera/cameraPullsBackToShowTheDanger.js';
import { stepNeeds } from '../needs/healthHungerWarmth.js';
import { workAtIt } from '../gather/nearestThingToUse.js';
import { craftRecipe } from '../craft/craftFromTheBelt.js';
import { RECIPE_PAGES } from '../craft/recipes.js';
import { awardFeatsEarned } from '../feats/featsEarnedInThisRun.js';
import { regrowTheFarGrounds } from '../gather/gatherFromTheFarGrounds.js';
import { trapsAndBellLinesAct } from '../gather/trapsAndBellLinesAct.js';
import { strikeLightningInAStorm } from '../weather/stormIsRainWindAndLightning.js';
import { biomeAt } from './biomes.js';
import { eatFromTheBelt } from '../cook/eatFromTheBelt.js';
import { dryTheRacks } from '../cook/dryingRackPreservesFood.js';
import { thrust } from '../defend/spearKeepsThemBack.js';
import { burnTheFireDown, feedOrLightTheFire, playerIsAtTheFire } from '../fire/fireFuelAndRadius.js';
import { burnTheTorchDown } from '../light/torchCarriesLightWithYou.js';
import { refreshLight } from '../light/fireLightIsTheSafeGround.js';
import { walkAndFace } from '../controls/walkAndFace.js';
import { stepWeather } from '../weather/weatherFrontsByDay.js';
import { clockOf } from '../daynight/duskCountdownAndLongShadows.js';
import { regrowTrees } from '../gather/chopTreesForWood.js';
import { regrowForage } from '../gather/forageBerriesAndFiber.js';
import { regrowFlint } from '../gather/mineFlintFromScree.js';
import { springSnares } from '../gather/snareCatchesSmallGame.js';
import { countTheNight } from '../score/nightsSurvived.js';

export function stepWorld(world, intents, dt) {
  if (world.over) {
    // The run is over: only the clock and the marks in the air go on, for the death screen.
    world.time += dt;
    ageMarks(world, dt);
    return;
  }
  if (heldByHitStop(world, dt)) return false;
  world.time += dt;
  stepWeather(world, dt);
  strikeLightningInAStorm(world, dt);
  refreshLight(world);
  turnNightAndDay(world);
  actOnIntents(world, intents, dt);
  walkAndFace(world, intents.moveX, intents.moveZ, dt);
  if (world.placing) aimThePiece(world);
  burnTheFireDown(world, dt);
  burnTheTorchDown(world, dt);
  dryTheRacks(world, dt);
  regrowForage(world, dt);
  regrowFlint(world, dt);
  regrowTrees(world);
  regrowTheFarGrounds(world, dt);
  sendTheNightWaves(world);
  sendPilfersByDay(world, dt);
  stepCreatures(world, dt);
  springSnares(world);
  trapsAndBellLinesAct(world, dt);
  stepNeeds(world, dt);
  readTheDark(world);
  stepCamera(world, dt);
  world.stats.biomes[biomeAt(world.player.x, world.player.z).key] = 1;
  awardFeatsEarned(world, dt);
  ageMarks(world, dt);
  return true;
}

export const STEP = 1 / 60;

function actOnIntents(world, intents, dt) {
  const player = world.player;
  player.thrust = Math.max(0, player.thrust - dt);
  if (intents.craft) {
    // [C] opens the first page of the strip, turns to the next, and after the last puts it away.
    const pages = RECIPE_PAGES.length;
    if (!world.craftOpen) {
      world.craftOpen = true;
      world.craftPage = 0;
    } else if ((world.craftPage ?? 0) < pages - 1) world.craftPage += 1;
    else {
      world.craftOpen = false;
      world.craftPage = 0;
    }
    if (!world.craftOpen) world.placing = null;
    world.sounds.push('tick');
  }
  if (intents.cancel) {
    world.craftOpen = false;
    world.placing = null;
  }
  if (intents.number) {
    if (world.craftOpen) craftRecipe(world, intents.number - 1);
    else if (intents.number <= world.belt.slots.length) {
      world.belt.selected = intents.number - 1;
      world.sounds.push('tick');
    }
  }
  if (world.placing) {
    if (intents.turn) turnThePiece(world);
    if (intents.confirm) confirmPlacing(world);
  } else if (intents.hit) thrust(world);
  if (intents.feed) {
    if (!playerIsAtTheFire(world)) say(world, 'STAND AT THE FIRE TO FEED IT');
    else {
      const fed = feedOrLightTheFire(world);
      if (!fed.ok) say(world, fed.why);
    }
  }
  if (intents.burn) {
    const choice = burnChoiceFor(world);
    if (choice) burnIt(world, choice);
    else say(world, world.fire.lit ? 'NOTHING BUILT WITHIN REACH TO BURN' : 'THE FIRE IS COLD');
  }
  if (intents.choiceZ) takeChoice(world, 'z');
  if (intents.choiceX) takeChoice(world, 'x');
  if (intents.eat) {
    const ate = eatFromTheBelt(world);
    if (!ate.ok) say(world, ate.why);
  }
  workAtIt(world, intents.use && !world.placing, dt);
}

function say(world, text) {
  world.sounds.push('no');
  world.floats.push({ text, x: world.player.x, z: world.player.z, age: 0, colour: '#ff9c7a' });
}

function turnNightAndDay(world) {
  const clock = clockOf(world);
  const night = world.night;
  if (!night.active && clock.phase === 'night') {
    night.active = true;
    night.index += 1;
    night.began = world.time;
    night.waves = wavesForNight(night.index);
    night.mirebackCame = false;
    world.stats.hitsAtDusk = world.stats.hitsTaken;
    // As each night falls the idea of the game is said once across the top of the screen.
    world.banner = { idea: true, age: 0, lasts: 7 };
    world.sounds.push('nightfall');
  } else if (night.active && clock.phase !== 'night' && clock.darkness < 0.5) {
    night.active = false;
    night.waves = [];
    countTheNight(world);
    world.banner = { text: `DAWN: ${world.stats.nights} OF ${RUN_NIGHTS} NIGHTS HELD`, sub: world.stats.nights === RUN_NIGHTS - 1 ? 'ONE MORE, AND IT IS THE LONGEST. STOCK UP.' : 'FORAGE, BUILD, AND MIND WHERE THE SHADOWS WILL FALL.', age: 0 };
    world.sounds.push('dawn');
    // The seventh dawn ends the run: the light was held.
    if (runIsWon(world.stats.nights)) world.over = { cause: 'DAWN', won: true, at: world.time };
  }
}

/** Floating marks, embers flying to the fire and puffs all age out here. */
function ageMarks(world, dt) {
  for (const float of world.floats) float.age += dt;
  world.floats = world.floats.filter((float) => float.age < 1.6);
  for (const ember of world.embers) ember.age += dt;
  world.embers = world.embers.filter((ember) => ember.age < 0.9);
  for (const puff of world.puffs) puff.age += dt;
  world.puffs = world.puffs.filter((puff) => puff.age < 0.8);
  for (const tree of world.trees) tree.shake = Math.max(0, tree.shake - dt * 3);
  for (const piece of world.pieces) piece.wobble = Math.max(0, piece.wobble - dt * 3);
  world.fire.flare = Math.max(0, world.fire.flare - dt * 1.5);
  world.shake = Math.max(0, world.shake - dt * 1.8);
  if (world.banner) {
    world.banner.age += dt;
    if (world.banner.age > (world.banner.lasts ?? 5)) world.banner = null;
  }
}
