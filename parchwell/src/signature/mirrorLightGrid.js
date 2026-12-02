export function computeMirrorCones(structures = []) {
  const sources = [];
  for (const s of structures) {
    if (!s || s.hp <= 0) continue;
    if (s.type === 'mirror_lantern') {
      sources.push({
        id: s.id,
        x: s.x,
        z: s.z,
        angle: s.rotation || 0,
        range: 11.0,
        coneCos: 0.35,
        repelStrength: 1.0,
        kind: 'lantern',
      });
    } else if (s.type === 'prism_beacon') {
      sources.push({
        id: s.id,
        x: s.x,
        z: s.z,
        angle: s.rotation || 0,
        range: 16.0,
        coneCos: -1.0,
        repelStrength: 1.45,
        kind: 'beacon',
      });
    } else if (s.type === 'signal_brazier') {
      sources.push({
        id: s.id,
        x: s.x,
        z: s.z,
        angle: 0,
        range: 7.5,
        coneCos: -1.0,
        repelStrength: 0.65,
        kind: 'brazier',
      });
    }
  }
  return sources;
}

export function getIlluminationAt(cones, x, z) {
  let light = 0;
  let strongest = null;
  for (const c of cones) {
    const dx = x - c.x;
    const dz = z - c.z;
    const dist = Math.hypot(dx, dz);
    if (dist > c.range || dist < 0.001) continue;
    let dirMatch = 1.0;
    if (c.coneCos > -0.99) {
      const dot = (dx / dist) * Math.cos(c.angle) + (dz / dist) * Math.sin(c.angle);
      if (dot < c.coneCos && dist > 3.2) continue;
      dirMatch = Math.max(0.5, (dot + 1) * 0.5);
    }
    const falloff = (1 - dist / c.range) * c.repelStrength * dirMatch;
    if (falloff > light) {
      light = falloff;
      strongest = c;
    }
  }
  return { light: Number(light.toFixed(3)), strongest };
}

export function isRepelledByLight(cones, x, z, threshold = 0.25) {
  const info = getIlluminationAt(cones, x, z);
  if (info.light < threshold || !info.strongest) {
    return { repelled: false, pushX: 0, pushZ: 0, light: info.light };
  }
  const dx = x - info.strongest.x;
  const dz = z - info.strongest.z;
  const len = Math.max(0.01, Math.hypot(dx, dz));
  return {
    repelled: true,
    pushX: dx / len,
    pushZ: dz / len,
    light: info.light,
  };
}
