// Each night sends waves out of the treeline, more and heavier as the nights go on. A pack arrives on the
// bearing of a shadow lane when one is open (they have smelt the door). At dawn they all go back to the trees.
import { RUN_NIGHTS, nightSecondsOf } from '../run/sevenNightsToTheLongestNight.js';
import { shadowLanes } from '../light/fireLightIsTheSafeGround.js';
import { newCreature } from './creatureKinds.js';
import { darkWoodNearest } from './tindergrubNestsInUnlitWood.js';

export function wavesForNight(nightIndex) {
  const waves = [{ at: 3, kind: 'stilt' }, { at: 16, kind: 'runner' }];
  if (nightIndex >= 1) waves.push({ at: 28, kind: 'brunt' }, { at: 40, kind: 'runner' });
  // The second night brings the two that fly; the third, the two that hide.
  if (nightIndex >= 1) waves.push({ at: 10, kind: 'hushwing' }, { at: 21, kind: 'lampeater' });
  if (nightIndex >= 2) waves.push({ at: 9, kind: 'stilt' }, { at: 34, kind: 'stilt' }, { at: 1, kind: 'liewood' }, { at: 24, kind: 'grubble' });
  if (nightIndex >= 4) waves.push({ at: 30, kind: 'lampeater' }, { at: 44, kind: 'liewood' });
  // The other eight come in by twos, a night at a time, so each is met before the next.
  for (const wave of LATER_KINDS_BY_NIGHT) if (nightIndex >= wave.from && (nightIndex - wave.from) % wave.every === 0) waves.push({ at: wave.at, kind: wave.kind });
  for (let extra = 3; extra <= nightIndex; extra += 1) waves.push({ at: 6 + ((extra * 13) % (nightSecondsOf(nightIndex) - 20)), kind: extra % 2 ? 'runner' : 'brunt' });
  // The longest night keeps sending them long after any other night would have ended.
  if (nightIndex >= RUN_NIGHTS - 1) waves.push({ at: 62, kind: 'stilt' }, { at: 76, kind: 'runner' }, { at: 90, kind: 'brunt' }, { at: 102, kind: 'runner' });
  return waves.sort((a, b) => a.at - b.at);
}

/** Which night each of the later eight first comes, how far into the night, and how often after that. */
export const LATER_KINDS_BY_NIGHT = [
  { kind: 'tindergrub', from: 0, at: 30, every: 2 },
  { kind: 'hoarbreath', from: 1, at: 34, every: 2 },
  { kind: 'greasemaw', from: 1, at: 46, every: 2 },
  { kind: 'stockstill', from: 2, at: 14, every: 2 },
  { kind: 'soothound', from: 2, at: 42, every: 1 },
  { kind: 'dimwalker', from: 3, at: 12, every: 1 },
  { kind: 'duskflock', from: 3, at: 5, every: 2 },
  // The mireback is not on the list: it comes with the rain (below).
];

export const TREELINE = 27;

export function sendTheNightWaves(world) {
  const night = world.night;
  if (!night.active) return;
  const since = world.time - night.began;
  while (night.waves.length && night.waves[0].at <= since) {
    const kind = night.waves.shift().kind;
    // A tindergrub only sets out when there is dark wood for it to nest in.
    if (kind === 'tindergrub' && !darkWoodNearest(world, world.fire)) continue;
    spawnWave(world, kind);
  }
  // THE MIREBACK comes once in any night it rains, from the second night on.
  if (night.index >= 1 && !night.mirebackCame && world.weather.rain > 0.6 && since > 8) {
    night.mirebackCame = true;
    spawnWave(world, 'mireback');
  }
}

export function spawnWave(world, kind, bearing = null) {
  let angle = bearing ?? world.rng() * Math.PI * 2;
  if (kind === 'runner' && bearing === null) {
    const lanes = shadowLanes(world);
    if (lanes.length) angle = Math.atan2(lanes[0].outerZ - world.fire.z, lanes[0].outerX - world.fire.x) + (world.rng() - 0.5) * 0.3;
  }
  world.packCount = (world.packCount ?? 0) + 1;
  const count = kind === 'runner' ? 3 : 1;
  for (let i = 0; i < count; i += 1) {
    const spread = angle + (i - (count - 1) / 2) * 0.09;
    // The liewood is already sitting just past the edge when you notice it; the hushwing perches close in the dark.
    const reach = world.light.sources[0]?.radius ?? 6;
    const distance = kind === 'liewood' ? reach + 3.5 : kind === 'hushwing' ? reach + 6 : TREELINE + i * 1.2;
    world.creatures.push(newCreature(kind, world.fire.x + Math.cos(spread) * distance, world.fire.z + Math.sin(spread) * distance, world.packCount));
  }
  if (kind !== 'liewood') world.sounds.push(`far-${kind}`);
}

/** By day a pilfer comes now and then, sooner when there is food hanging in the open. */
export function sendPilfersByDay(world, dt) {
  if (world.light.darkness > 0.2) return;
  const bait = world.pieces.some((piece) => piece.kind === 'rack' && piece.hung.length > 0);
  world.pilferIn = (world.pilferIn ?? 38) - dt * (bait ? 1.8 : 1);
  if (world.pilferIn > 0 || world.creatures.some((c) => c.kind === 'pilfer')) return;
  world.pilferIn = 42 + world.rng() * 30;
  const angle = world.rng() * Math.PI * 2;
  world.packCount = (world.packCount ?? 0) + 1;
  world.creatures.push(newCreature('pilfer', Math.cos(angle) * 22, Math.sin(angle) * 22, world.packCount));
}
