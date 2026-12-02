// Nothing arrives unannounced. As soon as a creature's eyes can be seen, a warning names its kind, the compass
// bearing it comes from and the seconds until it reaches the edge of your light: "PACK · NORTH · 6 s".
import { CREATURE_KINDS } from '../creatures/creatureKinds.js';
import { distanceIntoTheDark, isLit } from '../light/fireLightIsTheSafeGround.js';
import { fogOnTheEdge } from '../weather/fogHidesTheEdge.js';
import { compassWord } from '../world/compassWords.js';
import { noteMet } from '../score/nightsSurvived.js';

export function readTheDark(world) {
  const seenWithin = fogOnTheEdge(world).eyesSeenWithin;
  const byGroup = new Map();
  for (const creature of world.creatures) {
    if (creature.gone || creature.kind === 'pilfer' || creature.posing) continue;
    const kind = CREATURE_KINDS[creature.kind];
    noteMetWhenSeen(world, creature);
    const fromFire = Math.hypot(creature.x - world.fire.x, creature.z - world.fire.z);
    if (fromFire > seenWithin && !(creature.belled > 0)) continue;
    const toEdge = distanceIntoTheDark(world, creature.x, creature.z);
    // Inside the light's reach yet standing in the dark: it is in a shadow lane, and the count is now to YOU.
    const inLane = toEdge <= 0 && creature.kind !== 'brunt' && !isLit(world, creature.x, creature.z);
    const toPlayer = Math.max(0, Math.hypot(creature.x - world.player.x, creature.z - world.player.z) - (kind.lungeReach ?? 0));
    const metres = inLane ? toPlayer : toEdge;
    // The four that do not walk the dark say for themselves what they are doing and how long you have.
    const own = kind.crossesLight || kind.own || creature.kind === 'liewood';
    const seconds = own ? (creature.eta ?? 99) : metres / kind.speed;
    const warning = {
      kind: creature.kind,
      name: kind.warnAs,
      from: compassWord(creature.x - world.fire.x, creature.z - world.fire.z),
      seconds,
      metres,
      atTheEdge: !own && !inLane && toEdge < 1.6,
      inLane: inLane && !own,
      x: creature.x,
      z: creature.z,
      height: kind.eyeHeight,
      windingUp: creature.state === 'windup',
      ramming: creature.state === 'ramming' && Boolean(creature.target),
      words: own && creature.doing ? `${kind.warnAs} · ${creature.doing}` : '',
      urgent: Boolean(creature.urgent),
    };
    const key = `${creature.kind}-${creature.pack}`;
    const known = byGroup.get(key);
    // One marker per pack: the member already in a lane speaks for it, otherwise the nearest.
    if (!known || (warning.inLane && !known.inLane) || (warning.inLane === known.inLane && warning.seconds < known.seconds)) byGroup.set(key, warning);
  }
  world.warnings = [...byGroup.values()].sort((a, b) => a.seconds - b.seconds);
  return world.warnings;
}

/** The words on a warning marker. */
export function warningWords(warning) {
  if (warning.words) return warning.words;
  if (warning.ramming) return `${warning.name} · BREAKING YOUR WALL`;
  if (warning.inLane) return `${warning.name} · IN THE LANE`;
  if (warning.atTheEdge) return `${warning.name} · AT THE EDGE`;
  return `${warning.name} · ${warning.from} · ${Math.max(1, Math.ceil(warning.seconds))} s`;
}

/** 0 (nothing near) to 1 (something arriving now): the camera and the music of the night listen to this. */
export function dangerNow(world) {
  let danger = 0;
  for (const warning of world.warnings) danger = Math.max(danger, 1 - Math.min(1, warning.seconds / 12));
  return danger;
}

/** A kind counts as met once one of them has been within sight of the fire. */
function noteMetWhenSeen(world, creature) {
  if (!world.stats.met[creature.kind] && Math.hypot(creature.x - world.fire.x, creature.z - world.fire.z) < 20) noteMet(world, creature.kind);
}
