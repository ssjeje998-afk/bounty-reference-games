// THE OTHER HALF OF THE IDEA. At night the ground a light reaches is the only safe ground. The reach comes from
// the fire's fuel, bent by wind and shrunk by rain; the edge is drawn on the terrain in chalk, and every rule in
// the game (where creatures may stand, where you keep warm) asks isLit() below.
import { rayReach, shadowCastersOf, shadowFallsOn, shadowLaneBehind } from '../build/everythingBuiltCastsAShadow.js';
import { fireRadius } from '../fire/fireFuelAndRadius.js';
import { leanOfTheLight } from '../weather/windBendsTheLight.js';
import { clockOf } from '../daynight/duskCountdownAndLongShadows.js';
import { BUILDABLE_PIECES } from '../build/buildablePieces.js';
import { heldTool } from '../inventory/beltOfSixSlots.js';
import { torchInHand } from './torchCarriesLightWithYou.js';
import { bouncedLights } from './mirrorAndShieldBounceFirelight.js';

export function isLit(world, x, z) {
  const light = world.light;
  if (!light.dark) return true;
  for (const source of light.sources) {
    const dx = x - source.x;
    const dz = z - source.z;
    const distance = Math.hypot(dx, dz);
    if (distance > source.radius * (1 + source.lean)) continue;
    if (distance > radiusToward(source, Math.atan2(dz, dx))) continue;
    if (!shadowFallsOn(light.casters, source.x, source.z, x, z)) return true;
  }
  return false;
}

/** Recomputed once per step: which lights burn, how far each reaches, and what stands in their way. */
export function refreshLight(world) {
  const clock = clockOf(world);
  const lean = leanOfTheLight(world);
  const sources = [];
  if (world.fire.lit) sources.push({ kind: 'fire', x: world.fire.x, z: world.fire.z, radius: fireRadius(world), lean: lean.amount, leanAngle: lean.angle });
  for (const piece of world.pieces) {
    const lamp = BUILDABLE_PIECES[piece.kind];
    // A lamp the lampeaters have been at throws a smaller circle until it burns back.
    if (lamp.lightRadius && !lamp.needsFirelight && !piece.fallen) sources.push({ kind: 'lantern', x: piece.x, z: piece.z, radius: lamp.lightRadius * (1 - (piece.eaten ?? 0)), lean: 0, leanAngle: 0, bright: Boolean(lamp.bright) });
  }
  const player = world.player;
  if (heldTool(world.belt) === 'torch' && player.torchSeconds > 0) sources.push({ kind: 'torch', x: player.x, z: player.z, radius: torchInHand(world).lightRadius, lean: 0, leanAngle: 0 });
  const casters = shadowCastersOf(world);
  sources.push(...bouncedLights(world, sources.find((source) => source.kind === 'fire'), casters, radiusToward));
  world.light = { dark: clock.isNight, darkness: clock.darkness, sources, casters };
  return world.light;
}

/** A light reaches further downwind than upwind: the wind bends its shape. */
export function radiusToward(source, angle) {
  return source.radius * (1 + source.lean * Math.cos(angle - source.leanAngle));
}

/** The lit shape of one light as a ring of ground points: full reach where nothing is in the way, cut short behind anything built. */
export function litOutline(world, source, samples = 180, casters = world.light.casters) {
  const points = [];
  for (let i = 0; i < samples; i += 1) {
    const angle = (i / samples) * Math.PI * 2;
    const reach = rayReach(casters, source.x, source.z, angle, radiusToward(source, angle));
    points.push({ x: source.x + Math.cos(angle) * reach, z: source.z + Math.sin(angle) * reach, reach, angle });
  }
  return points;
}

export function fireSource(world) {
  return world.light.sources.find((source) => source.kind === 'fire') ?? null;
}

/** Every shadow lane currently open in the firelight, nearest to the fire first. */
export function shadowLanes(world) {
  const fire = fireSource(world);
  if (!fire) return [];
  const lanes = [];
  for (const piece of world.pieces) {
    if (piece.fallen) continue;
    const lane = shadowLaneBehind(fire, piece, radiusToward);
    if (lane && !isLit(world, lane.innerX, lane.innerZ)) lanes.push(lane);
  }
  return lanes.sort((a, b) => a.reachesToFire - b.reachesToFire);
}

/** How far it is from a point to the nearest lit ground edge along the line to the fire (0 when already lit). */
export function distanceIntoTheDark(world, x, z) {
  const fire = fireSource(world);
  if (!fire) return Math.hypot(x - world.fire.x, z - world.fire.z);
  const angle = Math.atan2(z - fire.z, x - fire.x);
  return Math.max(0, Math.hypot(x - fire.x, z - fire.z) - radiusToward(fire, angle));
}
