import { computeMirrorCones } from '../signature/mirrorLightGrid.js';
import { playUiClick } from '../audio/uiChimes.js';

export function getCachedMirrorCones(world) {
  if (!world) return [];
  if (!Array.isArray(world.mirrorCones)) {
    world.mirrorCones = computeMirrorCones(world.structures || []);
  }
  return world.mirrorCones;
}

export function stepMirrorLanterns(world, dt) {
  if (!world) return [];
  world.mirrorCones = computeMirrorCones(world.structures || []);
  if (dt > 0) {
    for (const s of world.structures || []) {
      if (!s || s.hp <= 0) continue;
      if (s.type === 'mirror_lantern' || s.type === 'prism_beacon') {
        s.pulseTimer = (s.pulseTimer || 0) + dt;
      }
    }
  }
  return world.mirrorCones;
}

export function rotateNearestLantern(world, x, z, stepRad = Math.PI * 0.25, audio = null) {
  let best = null;
  let bestDist = 3.8;
  for (const s of world?.structures || []) {
    if (!s || s.hp <= 0 || s.type !== 'mirror_lantern') continue;
    const d = Math.hypot(s.x - x, s.z - z);
    if (d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  if (!best) return false;
  best.rotation = ((best.rotation || 0) + stepRad) % (Math.PI * 2);
  world.mirrorCones = computeMirrorCones(world.structures || []);
  if (audio) playUiClick(audio);
  return true;
}

export function getLanternBeamDescriptors(world) {
  const cones = getCachedMirrorCones(world);
  return cones.map((cone) => ({
    id: cone.id,
    x: cone.x,
    z: cone.z,
    angle: cone.angle,
    range: cone.range,
    isDirectional: cone.coneCos > -0.99,
    kind: cone.kind,
  }));
}

export function countActiveLanterns(structures = []) {
  return structures.filter((s) => s && s.hp > 0 && (s.type === 'mirror_lantern' || s.type === 'prism_beacon')).length;
}

export function findNearestLantern(structures = [], x, z) {
  let best = null;
  let bestDist = Infinity;
  for (const s of structures) {
    if (!s || s.hp <= 0) continue;
    if (s.type !== 'mirror_lantern' && s.type !== 'prism_beacon') continue;
    const d = Math.hypot(s.x - x, s.z - z);
    if (d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  return best;
}
