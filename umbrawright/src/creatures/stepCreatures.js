// Steps every creature by its own kind's file, applies the one shared law (light burns the night kinds) and
// clears away the ones that have gone.
import { isLit, shadowLanes } from '../light/fireLightIsTheSafeGround.js';
import { stepBrunt } from './bruntKnocksWallsDown.js';
import { CREATURE_KINDS } from './creatureKinds.js';
import { stepRunner } from './lanePackRunsShadowLanes.js';
import { isLunging } from './lungeFromTheDark.js';
import { fleeTheLight } from './moveOnlyThroughShadow.js';
import { stepPilfer } from './pilferStealsFoodByDay.js';
import { stepStilt } from './stiltWaitsAtTheLightsEdge.js';
import { lanternsBurnBack, stepLampeater } from './lampeaterSwarmEatsLampLight.js';
import { stepGrubble } from './grubbleSurfacesUnderARoof.js';
import { stepHushwing } from './hushwingGlidesAcrossTheLight.js';
import { liewoodUnmasked, stepLiewood } from './liewoodPosesAsALogPile.js';
import { stepStockstill } from './stockstillMovesOnlyWhenUnwatched.js';
import { countTheBrokenPlume, soothoundIsShadedBySmoke, stepSoothound } from './soothoundWalksUpTheSmoke.js';
import { burntOutOfItsNest, stepTindergrub } from './tindergrubNestsInUnlitWood.js';
import { stepGreasemaw } from './greasemawSmellsCookedFood.js';
import { stepMireback } from './mirebackCrossesOnlyInRain.js';
import { stepDuskflock } from './duskflockDimsTheStarlight.js';
import { dimwalkerStandsInDimLight, stepDimwalker } from './dimwalkerWalksTheDimOuterRing.js';
import { stepHoarbreath } from './hoarbreathBreathesFrostAcrossTheLight.js';
import { BUILDABLE_PIECES } from '../build/buildablePieces.js';
import { dropFromCreature } from '../gather/gatherFromTheFarGrounds.js';
import { noteCountered } from '../score/nightsSurvived.js';

export function stepCreatures(world, dt) {
  world.lanesNow = shadowLanes(world);
  const dawn = !world.light.dark;
  world.flockOverhead = 0;
  smudgePotsMoveFliersOn(world);
  for (const creature of world.creatures) {
    if (creature.gone) continue;
    creature.flinch = Math.max(0, creature.flinch - dt * 4);
    creature.scorch = Math.max(0, creature.scorch - dt * 2);
    if (creature.kind === 'pilfer') {
      stepPilfer(world, creature, dt);
      continue;
    }
    if (dawn || creature.leaving) {
      goHomeAtDawn(creature, dt);
      continue;
    }
    // The one shared law. Three kinds have their own way round it: moths want the light, the grubble is under it, the hushwing crosses it.
    // Two more have a rule of their own about which lit ground burns: the soothound is safe in smoke, the dimwalker in dim light.
    if (creature.kind !== 'brunt' && !CREATURE_KINDS[creature.kind].crossesLight && !isLunging(creature) && isLit(world, creature.x, creature.z) && !OWN_LIGHT_RULE[creature.kind]?.(world, creature)) {
      caughtByTheLight(world, creature);
      creature.posing = false;
      creature.doing = creature.kind === 'liewood' ? 'UNMASKED: BURNING IN THE LIGHT' : 'BURNING IN THE LIGHT';
      fleeTheLight(world, creature, dt);
      if (creature.gone) takenByTheLight(world, creature);
      continue;
    }
    STEP_BY_KIND[creature.kind](world, creature, dt);
  }
  lanternsBurnBack(world, dt);
  world.smokeFor = Math.max(0, (world.smokeFor ?? 0) - dt);
  world.creatures = world.creatures.filter((creature) => !creature.gone);
}

const STEP_BY_KIND = {
  stilt: stepStilt, runner: stepRunner, brunt: stepBrunt, lampeater: stepLampeater, grubble: stepGrubble, hushwing: stepHushwing, liewood: stepLiewood,
  stockstill: stepStockstill, soothound: stepSoothound, tindergrub: stepTindergrub, greasemaw: stepGreasemaw, mireback: stepMireback, duskflock: stepDuskflock, dimwalker: stepDimwalker, hoarbreath: stepHoarbreath,
};

const OWN_LIGHT_RULE = { soothound: soothoundIsShadedBySmoke, dimwalker: dimwalkerStandsInDimLight };

/** A light you built (lantern, glass lantern, brazier, tallow lamp, mirror or lens post) reaches this ground. */
function builtLightReaches(world, x, z) {
  return world.light.sources.some((source) => (source.kind === 'lantern' || source.kind === 'mirror') && Math.hypot(x - source.x, z - source.z) <= source.radius);
}

/**
 * Light has just caught a night thing. For four kinds that is their counter at work, and it is counted here, once
 * for each creature: a RUNNER caught in the light of something you built (the lantern that lights its lane); a
 * posing LIEWOOD caught in any light (unmasked); a SOOTHOUND whose plume a windbreak cut under it; a TINDERGRUB
 * whose nest was lit.
 */
function caughtByTheLight(world, creature) {
  if (creature.kind === 'soothound') countTheBrokenPlume(world, creature);
  if (creature.kind === 'tindergrub') burntOutOfItsNest(world, creature);
  if (creature.counted) return;
  if (creature.kind === 'runner' && builtLightReaches(world, creature.x, creature.z)) {
    creature.counted = true;
    noteCountered(world, 'runner');
    if (!world.creatures.some((other) => other !== creature && other.kind === 'runner' && other.pack === creature.pack && other.counted)) world.floats.push({ text: 'YOUR LANTERN LIT THEIR LANE', x: creature.x, z: creature.z, age: 0, colour: '#ffe2a0', big: true });
  } else if (creature.kind === 'liewood' && creature.posing) {
    creature.counted = true;
    noteCountered(world, 'liewood');
    world.stats.liewoodsUnmasked = (world.stats.liewoodsUnmasked ?? 0) + 1;
    world.floats.push({ text: 'YOUR LIGHT UNMASKED A LIEWOOD', x: creature.x, z: creature.z, age: 0, colour: '#ffe2a0', big: true });
  }
}

/** The light has killed it: it leaves what it carried (a liewood, the two logs it sat on). */
function takenByTheLight(world, creature) {
  if (creature.kind === 'liewood') liewoodUnmasked(world, creature);
  else dropFromCreature(world, creature);
}

/** A smudge pot's peat smoke: nothing that flies will stay within its reach. */
function smudgePotsMoveFliersOn(world) {
  for (const piece of world.pieces) {
    const reach = BUILDABLE_PIECES[piece.kind].smokes;
    if (!reach || piece.fallen) continue;
    for (const creature of world.creatures) {
      if (creature.gone || creature.leaving || !FLIES[creature.kind] || Math.hypot(creature.x - piece.x, creature.z - piece.z) > reach) continue;
      creature.leaving = true;
      noteCountered(world, creature.kind);
      world.floats.push({ text: `SMUDGE POT: THE ${CREATURE_KINDS[creature.kind].warnAs} WILL NOT STAY`, x: piece.x, z: piece.z, age: 0, colour: '#ffe2a0', big: true });
    }
  }
}

const FLIES = { lampeater: true, hushwing: true, duskflock: true };

function goHomeAtDawn(creature, dt) {
  creature.under = false;
  creature.posing = false;
  creature.state = 'approach';
  creature.doing = 'GOING BACK TO THE TREES';
  creature.urgent = false;
  const away = Math.atan2(creature.z, creature.x);
  const speed = CREATURE_KINDS[creature.kind].speed * 1.6;
  creature.x += Math.cos(away) * speed * dt;
  creature.z += Math.sin(away) * speed * dt;
  creature.facing = away;
  creature.stride += speed * dt;
  if (Math.hypot(creature.x, creature.z) > 34) creature.gone = true;
}
