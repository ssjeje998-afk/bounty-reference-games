// Builds every part of the 3D view once for a world, then draws a frame of it: each part reads the world and
// poses itself; nothing here changes the world.
import { clockOf } from '../daynight/duskCountdownAndLongShadows.js';
import { skyColoursByHour } from '../daynight/skyColoursByHour.js';
import { fogOnTheEdge } from '../weather/fogHidesTheEdge.js';
import { buildPieces } from './builtPiecesWithWoodGrain.js';
import { buildForage } from './bushesRocksAndReeds.js';
import { buildFarResources } from './resourcesOfTheFarGroundsModelled.js';
import { buildChalkEdge } from './chalkEdgeOfTheLight.js';
import { buildCharacter } from './characterWithLimbs.js';
import { buildCreatures } from './creatureSilhouettes.js';
import { buildFire } from './fireFlamesSparksAndLight.js';
import { buildGround } from './groundStreamAndScree.js';
import { buildPines } from './pineTreesThatSway.js';
import { buildWeather } from './rainStreaksAndFogBanks.js';
import { aimStageCamera, lightTheStage } from './sceneAndRenderer.js';
import { buildSparks } from './sparksChipsAndEmbers.js';
import { buildSky } from './sunMoonStarsAndSky.js';

export function buildWorldView(stage, world) {
  // A new run gets a fresh scene: everything from the last one is dropped.
  const keep = new Set([stage.sun, stage.sun.target, stage.moon, stage.moonRim, stage.ambient]);
  for (const child of [...stage.scene.children]) if (!keep.has(child)) stage.scene.remove(child);
  const scene = stage.scene;
  return {
    world,
    ground: buildGround(scene, world),
    pines: buildPines(scene, world),
    forage: buildForage(scene, world),
    farResources: buildFarResources(scene, world),
    pieces: buildPieces(scene),
    fire: buildFire(scene, world),
    chalk: buildChalkEdge(scene),
    character: buildCharacter(scene),
    creatures: buildCreatures(scene),
    sky: buildSky(scene),
    weather: buildWeather(scene),
    sparks: buildSparks(scene),
  };
}

export function drawWorld3d(stage, view, time) {
  const world = view.world;
  const clock = clockOf(world);
  aimStageCamera(stage, world, time);
  const colours = skyColoursByHour(clock, world.weather);
  lightTheStage(stage, clock, colours, world.weather, fogOnTheEdge(world).viewDistance);
  // Lightning in a storm: for an instant the whole clearing is as bright as day.
  if (world.flash > 0) stage.ambient.intensity += world.flash * 4;
  view.ground.update(time, clock.darkness, world);
  view.pines.update(world, time);
  view.forage.update(world, time);
  view.farResources.update(world, time);
  view.pieces.update(world, time);
  view.fire.update(world, time);
  view.chalk.update(world, time);
  view.character.update(world, time);
  view.creatures.update(world, time);
  view.sky.update(world, clock, world.weather, stage.camera, colours);
  view.weather.update(world, time);
  view.sparks.update(world, time);
  stage.renderer.render(stage.scene, stage.camera);
}
