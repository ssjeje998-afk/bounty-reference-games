import { BALANCE } from '../config/balance.js';
import { getItemDef } from '../config/items.js';
import { findNearestNode, harvestNode } from '../world/resourceNodes.js';
import { addInventoryItem } from '../world/worldState.js';
import { spawnGatherBanner } from '../combat/damageNumbers.js';
import { applyLightImpactFeel } from '../combat/hitFeel.js';
import { playGatherHit } from '../audio/combatStingers.js';

export function computeGatherPower(world) {
  const hasPick = (world?.inventory?.copper_pick || 0) > 0;
  return {
    power: hasPick ? 24 : 16,
    bonusYield: hasPick ? 1 : 0,
    staminaCost: BALANCE.gatherStaminaCost,
  };
}

export function getNodeMaterialTag(nodeKind) {
  if (nodeKind === 'sunglass_vein') return 'sunglass';
  if (nodeKind === 'reeds' || nodeKind === 'dates_palm') return 'reeds';
  return 'stone';
}

export function tryGatherAtPlayer(world, audio = null) {
  const p = world?.player;
  if (!p || world.outcome) return { ok: false, reason: 'inactive' };
  const node = findNearestNode(world.nodes, p.x, p.z, 3.4);
  if (!node) return { ok: false, reason: 'no_node' };

  const tool = computeGatherPower(world);
  if (p.stamina < tool.staminaCost) {
    return { ok: false, reason: 'low_stamina' };
  }

  p.stamina = Math.max(0, p.stamina - tool.staminaCost);
  p.swingTimer = 0.24;
  p.attackCooldown = 0.3;
  p.aimAngle = Math.atan2(node.z - p.z, node.x - p.x);

  const bonus = (node.itemId === 'sunglass' || node.itemId === 'copper') ? tool.bonusYield : 0;
  const result = harvestNode(node, tool.power, bonus);
  if (!result.hit) return { ok: false, reason: 'missed' };

  applyLightImpactFeel(world);
  if (audio) playGatherHit(audio, getNodeMaterialTag(node.kind));

  if (result.harvested && result.itemId) {
    const added = addInventoryItem(world, result.itemId, result.amount);
    if (world.stats) world.stats.gathered = (world.stats.gathered || 0) + added;
    const def = getItemDef(result.itemId);
    const shortName = def ? def.name.toUpperCase() : result.itemId.toUpperCase();
    spawnGatherBanner(world, node.x, node.y, node.z, shortName, added, tool.staminaCost);
    return { ok: true, harvested: true, itemId: result.itemId, amount: added };
  }
  return { ok: true, harvested: false, itemId: node.itemId, amount: 0 };
}

export function getGatherPromptLabel(world) {
  const p = world?.player;
  if (!p) return '';
  const node = findNearestNode(world.nodes, p.x, p.z, 3.4);
  if (!node) return '';
  const def = getItemDef(node.itemId);
  return `[LMB] GATHER ${def ? def.name.toUpperCase() : node.itemId.toUpperCase()}`;
}
