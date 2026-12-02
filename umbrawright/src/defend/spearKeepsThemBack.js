// A thrust with the spear (or a shove with bare hands) hits whatever is in front of you: it hurts, knocks the
// creature back into the dark and breaks a lunge that is winding up. The spear is two wood and a flint, and the
// same two wood are 27 seconds of firelight if the night goes badly. Aim matters: a thrust that lands dead ahead
// is a CLEAN HIT for the full 14; one that only catches the creature to the side is a GLANCING 8.
import { hitLanded } from '../feel/hitsAndPickupsReadInstantly.js';
import { heldTool, selectedItem } from '../inventory/beltOfSixSlots.js';
import { ITEM_KINDS } from '../inventory/itemKinds.js';
import { shakeTheRattle } from '../creatures/duskflockDimsTheStarlight.js';
import { addToBelt } from '../inventory/beltOfSixSlots.js';
import { wrapAngle } from '../world/compassWords.js';
import { CREATURE_KINDS } from '../creatures/creatureKinds.js';

export function thrust(world) {
  const player = world.player;
  if (player.thrust > 0) return;
  const spear = heldTool(world.belt) === 'spear';
  player.thrust = THRUST_SECONDS;
  if (heldTool(world.belt) === 'rattle') {
    shakeTheRattle(world, ITEM_KINDS.rattle.heardWithin);
    return;
  }
  world.sounds.push(spear ? 'thrust' : 'shove');
  const reach = spear ? ITEM_KINDS[selectedItem(world.belt)].reach : 1.5;
  const damage = spear ? 14 : 4;
  for (const creature of world.creatures) {
    if (creature.gone || creature.under) continue;
    const dx = creature.x - player.x;
    const dz = creature.z - player.z;
    const distance = Math.hypot(dx, dz);
    if (distance > reach + CREATURE_KINDS[creature.kind].girth) continue;
    const off = Math.abs(wrapAngle(Math.atan2(dz, dx) - player.facing));
    if (off > 0.75) continue;
    const clean = spear && off < CLEAN_WITHIN;
    if (clean) world.stats.cleanHits = (world.stats.cleanHits ?? 0) + 1;
    hitCreature(world, creature, spear && !clean ? GLANCING_DAMAGE : damage, dx / (distance || 1), dz / (distance || 1), spear ? 1.8 : 0.8, spear ? (clean ? 'CLEAN HIT' : 'GLANCING') : '');
  }
}

export const THRUST_SECONDS = 0.38;
export const CLEAN_WITHIN = 0.3;
export const GLANCING_DAMAGE = 8;

export function hitCreature(world, creature, damage, pushX, pushZ, push, words = '') {
  const kind = CREATURE_KINDS[creature.kind];
  creature.health -= damage;
  creature.flinch = 1;
  creature.x += pushX * push / kind.weight;
  creature.z += pushZ * push / kind.weight;
  if (creature.state === 'windup') {
    creature.state = 'recoil';
    creature.stateFor = 0.5;
    world.floats.push({ text: 'LUNGE BROKEN', x: creature.x, z: creature.z, age: 0, colour: '#ffe2a0' });
  }
  world.sounds.push('hit');
  world.puffs.push({ kind: 'ink', x: creature.x, z: creature.z, y: kind.eyeHeight, age: 0 });
  hitLanded(world, creature.x, kind.eyeHeight * 0.8 + 0.3, creature.z, damage, '#ffffff', words);
  if (creature.health <= 0) {
    creature.gone = true;
    world.stats.creaturesDriven += 1;
    world.sounds.push(`die-${creature.kind}`);
    world.floats.push({ text: `${kind.name} DRIVEN OFF`, x: creature.x, z: creature.z, age: 0, colour: '#ffe2a0', big: true });
    if (creature.kind === 'pilfer' && addToBelt(world.belt, 'rawMeat', 1)) world.floats.push({ text: '+1 RAW MEAT', x: creature.x, z: creature.z, age: -0.3, colour: '#e08a80' });
  }
}
