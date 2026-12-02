// THE TINDERGRUB: a fat pale grub with an orange head. It wants built wood that the light does not reach: a
// woodpile first, then a rack, a roof, a palisade standing out in the dark. It crawls to it through shadow,
// nests, and eats it hollow until it falls; reach in and it bites. Its counter is ANY LIGHT ON THE WOOD (a
// tallow lamp is the cheap one): lit, the grub burns out of its nest and leaves a lump of tallow.
import { BUILDABLE_PIECES, woodIn } from '../build/buildablePieces.js';
import { nameOfPiece } from '../build/everythingBuiltCastsAShadow.js';
import { isLit } from '../light/fireLightIsTheSafeGround.js';
import { strikePlayer } from '../needs/healthHungerWarmth.js';
import { noteCountered } from '../score/nightsSurvived.js';
import { CREATURE_KINDS } from './creatureKinds.js';
import { stepThroughShadow } from './moveOnlyThroughShadow.js';

export function stepTindergrub(world, grub, dt) {
  const kind = CREATURE_KINDS.tindergrub;
  const player = world.player;
  grub.cooldown = Math.max(0, grub.cooldown - dt);
  burntOutOfItsNest(world, grub);
  if (grub.nest && (!world.pieces.includes(grub.nest) || isLit(world, grub.nest.x, grub.nest.z))) grub.nest = null;
  grub.nest ??= darkWoodNearest(world, grub);
  const nest = grub.nest;
  if (!nest) {
    grub.idle = (grub.idle ?? 0) + dt;
    stepThroughShadow(world, grub, world.fire.x, world.fire.z, kind.speed * 0.4, dt);
    grub.eta = 99;
    say(grub, 'NO WOOD IN THE DARK TO NEST IN', false);
    if (grub.idle > (grub.counted ? 4 : 14)) grub.leaving = true;
    return;
  }
  const toNest = Math.hypot(nest.x - grub.x, nest.z - grub.z);
  grub.eta = Math.max(0, toNest - NESTS_WITHIN) / kind.speed;
  if (toNest > NESTS_WITHIN) {
    stepThroughShadow(world, grub, nest.x, nest.z, kind.speed, dt);
    say(grub, `CRAWLING TO YOUR ${nameOfPiece(world, nest)}`, false);
    return;
  }
  grub.nested = true;
  nest.strength -= kind.gnawsPerSecond * dt;
  nest.wobble = Math.max(nest.wobble, 0.25);
  say(grub, `EATING YOUR ${BUILDABLE_PIECES[nest.kind].name} HOLLOW`, true);
  if (nest.strength <= 0) {
    world.pieces.splice(world.pieces.indexOf(nest), 1);
    world.stats.piecesKnockedDown += 1;
    world.puffs.push({ kind: 'dust', x: nest.x, z: nest.z, y: 0.3, age: 0 });
    world.floats.push({ text: `${BUILDABLE_PIECES[nest.kind].name} EATEN HOLLOW`, x: nest.x, z: nest.z, age: 0, colour: '#ff8a5c', big: true });
    world.sounds.push('fall');
    grub.nest = null;
  }
  if (Math.hypot(player.x - grub.x, player.z - grub.z) < 1.7 && grub.cooldown <= 0) {
    strikePlayer(world, kind.biteDamage, kind.name);
    grub.cooldown = 2.2;
  }
}

export const NESTS_WITHIN = 1.5;

/** THE COUNTER: the wood it chose (or was eating) still stands and is now in light. Counted once for each grub. */
export function burntOutOfItsNest(world, grub) {
  const nest = grub.nest;
  if (grub.counted || !nest || !world.pieces.includes(nest) || !isLit(world, nest.x, nest.z)) return;
  grub.counted = true;
  noteCountered(world, 'tindergrub');
  world.stats.creaturesDriven += 1;
  world.floats.push({ text: `LIGHT ON YOUR ${BUILDABLE_PIECES[nest.kind].name}: THE TINDERGRUB IS BURNT OUT`, x: nest.x, z: nest.z, age: 0, colour: '#ffe2a0', big: true });
}

/** Built wood worth nesting in (four logs or more) that no light reaches: woodpiles before anything else. */
export function darkWoodNearest(world, grub) {
  let best = null;
  let bestScore = Infinity;
  for (const piece of world.pieces) {
    if (piece.fallen || woodIn(piece.kind) < 4 || isLit(world, piece.x, piece.z)) continue;
    const score = Math.hypot(piece.x - grub.x, piece.z - grub.z) - (piece.kind === 'woodpile' ? 30 : 0);
    if (score < bestScore) {
      best = piece;
      bestScore = score;
    }
  }
  return best;
}

function say(grub, doing, urgent) {
  grub.doing = doing;
  grub.urgent = urgent;
}
