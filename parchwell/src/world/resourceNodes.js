import { sampleTerrainHeight } from './canyonBiomes.js';

const NODE_SPECS = [
  { kind: 'reeds', itemId: 'reeds', count: 10, minR: 7.5, maxR: 15.5, angleMin: -Math.PI, angleMax: Math.PI, hp: 28, yieldAmt: 3 },
  { kind: 'dates_palm', itemId: 'dates', count: 6, minR: 8.2, maxR: 14.5, angleMin: -Math.PI, angleMax: Math.PI, hp: 24, yieldAmt: 2 },
  { kind: 'sunglass_vein', itemId: 'sunglass', count: 8, minR: 16.5, maxR: 38, angleMin: Math.PI * 0.78, angleMax: Math.PI * 1.45, hp: 38, yieldAmt: 2 },
  { kind: 'copper_rock', itemId: 'copper', count: 9, minR: 16.0, maxR: 37, angleMin: -Math.PI * 0.9, angleMax: -Math.PI * 0.2, hp: 42, yieldAmt: 2 },
  { kind: 'flint_boulder', itemId: 'flint', count: 8, minR: 15.5, maxR: 36, angleMin: -Math.PI, angleMax: Math.PI, hp: 32, yieldAmt: 3 },
  { kind: 'salt_crust', itemId: 'salt', count: 6, minR: 16.5, maxR: 37, angleMin: -Math.PI * 0.25, angleMax: Math.PI * 0.35, hp: 30, yieldAmt: 3 },
  { kind: 'obsidian_spire', itemId: 'obsidian', count: 5, minR: 23.0, maxR: 40, angleMin: Math.PI * 0.35, angleMax: Math.PI * 0.85, hp: 48, yieldAmt: 2 },
];

export function generateResourceNodes(rng) {
  const nodes = [];
  let idx = 1;
  for (const spec of NODE_SPECS) {
    for (let i = 0; i < spec.count; i++) {
      const angle = rng.range(spec.angleMin, spec.angleMax);
      const radius = rng.range(spec.minR, spec.maxR);
      const x = Number((Math.cos(angle) * radius).toFixed(2));
      const z = Number((Math.sin(angle) * radius).toFixed(2));
      nodes.push({
        id: `node_${idx++}`,
        kind: spec.kind,
        itemId: spec.itemId,
        x,
        y: sampleTerrainHeight(x, z),
        z,
        hp: spec.hp,
        maxHp: spec.hp,
        yieldAmt: spec.yieldAmt,
        depleted: false,
        respawnTimer: 0,
        scale: Number(rng.range(0.88, 1.22).toFixed(2)),
        rotation: Number(rng.range(0, Math.PI * 2).toFixed(2)),
      });
    }
  }
  return nodes;
}

export function findNearestNode(nodes = [], x, z, maxDist = 3.4) {
  let best = null;
  let bestDist = maxDist;
  for (const node of nodes) {
    if (!node || node.depleted) continue;
    const d = Math.hypot(node.x - x, node.z - z);
    if (d < bestDist) {
      bestDist = d;
      best = node;
    }
  }
  return best;
}

export function harvestNode(node, power = 16, bonusYield = 0) {
  if (!node || node.depleted) return { hit: false, harvested: false, itemId: null, amount: 0 };
  node.hp = Math.max(0, node.hp - power);
  if (node.hp > 0) {
    return { hit: true, harvested: false, itemId: node.itemId, amount: 0 };
  }
  node.depleted = true;
  node.respawnTimer = 65;
  return {
    hit: true,
    harvested: true,
    itemId: node.itemId,
    amount: node.yieldAmt + bonusYield,
  };
}

export function respawnDepletedNodes(nodes = [], dt) {
  if (dt <= 0) return;
  for (const node of nodes) {
    if (!node || !node.depleted) continue;
    node.respawnTimer -= dt;
    if (node.respawnTimer <= 0) {
      node.depleted = false;
      node.hp = node.maxHp;
      node.respawnTimer = 0;
    }
  }
}
