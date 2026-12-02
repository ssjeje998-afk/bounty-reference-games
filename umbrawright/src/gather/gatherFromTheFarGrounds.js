// Working a node in one of the far grounds: every stroke of [E] is one bark, clay, herb or whatever it gives,
// into the pouch or onto the belt. Nodes grow back slowly, and they are scattered once from the world's seed.
import { pickedUp } from '../feel/hitsAndPickupsReadInstantly.js';
import { addToBelt } from '../inventory/beltOfSixSlots.js';
import { ITEM_KINDS } from '../inventory/itemKinds.js';
import { noteGathered } from '../score/nightsSurvived.js';
import { BIOMES, biomeAt } from '../world/biomes.js';
import { seededRandom } from '../world/seededRandom.js';
import { farResources } from './resources/resourcesOfTheFarGrounds.js';
import { creatureDrops, nearResources } from './resources/resourcesRoundTheCamp.js';

export function gatherFromNode(world, node) {
  const kind = RESOURCE_NODES[node.kind];
  if (node.left <= 0) return { ok: false, why: 'NOTHING LEFT HERE YET' };
  if (addToBelt(world.belt, kind.gives, 1) === 0) return { ok: false, why: ITEM_KINDS[kind.gives].pouch ? `POUCH HOLDS NO MORE ${ITEM_KINDS[kind.gives].name}` : 'BELT FULL' };
  node.left -= 1;
  node.rustle = 1;
  world.sounds.push('pick');
  pickedUp(world, kind.gives, node.x, node.z, ITEM_KINDS[kind.gives].colour);
  noteGathered(world, kind.gives);
  return { ok: true };
}

export const RESOURCE_NODES = farResources();

/** Every kind of thing there is to gather from: for the codex and the facts line. */
export const ALL_RESOURCES = { ...nearResources(), ...RESOURCE_NODES };
export const CREATURE_DROPS = creatureDrops();

export function regrowTheFarGrounds(world, dt) {
  for (const node of world.nodes) {
    node.rustle = Math.max(0, (node.rustle ?? 0) - dt * 3);
    const kind = RESOURCE_NODES[node.kind];
    if (node.left >= kind.holds) continue;
    node.regrow += dt;
    if (node.regrow > kind.regrows) {
      node.left += 1;
      node.regrow = 0;
    }
  }
}

/** Scattered with a random stream of its own, so the camp, trees and stones of a seed stay exactly where they were. */
export function scatterTheFarGrounds(world) {
  const rng = seededRandom(world.seed + 7919);
  world.nodes = [];
  for (const [key, kind] of Object.entries(RESOURCE_NODES)) {
    const biome = BIOMES[kind.biome];
    let placed = 0;
    for (let tries = 0; tries < 200 && placed < kind.count; tries += 1) {
      const angle = rng() * Math.PI * 2;
      const distance = Math.sqrt(rng()) * (biome.radius - 1);
      const x = biome.centre[0] + Math.cos(angle) * distance;
      const z = biome.centre[1] + Math.sin(angle) * distance;
      if (biomeAt(x, z) !== biome) continue;
      if (world.nodes.some((node) => Math.hypot(node.x - x, node.z - z) < 2.4) || world.trees.some((tree) => Math.hypot(tree.x - x, tree.z - z) < 1.5)) continue;
      world.nodes.push({ kind: key, x, z, left: kind.holds, regrow: 0, turn: rng() * 6.28, size: 0.8 + rng() * 0.4 });
      placed += 1;
    }
  }
}

/** A creature's counter took it: what it leaves goes into the pouch (or onto the belt). */
export function dropFromCreature(world, creature, which = 'gives') {
  const item = CREATURE_DROPS[creature.kind]?.[which];
  if (!item || addToBelt(world.belt, item, 1) === 0) return;
  world.floats.push({ text: `+1 ${ITEM_KINDS[item].name}`, item, x: creature.x, z: creature.z, age: -0.3, colour: ITEM_KINDS[item].colour });
  noteGathered(world, item);
}
