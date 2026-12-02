export function createExpeditionLandmarks() {
  return [
    {
      id: 'oasis_heart',
      name: 'Oasis Heart',
      x: 0,
      z: 0,
      chartX: 0.5,
      chartY: 0.5,
      radius: 10,
      discovered: true,
      note: 'Finite turquoise spring anchoring the camp.',
    },
    {
      id: 'salt_flats',
      name: 'Salt Flats',
      x: 29,
      z: 6,
      chartX: 0.8,
      chartY: 0.56,
      radius: 11,
      discovered: false,
      note: 'Glaring crusted pan rich in Brine Salt.',
    },
    {
      id: 'obsidian_ridge',
      name: 'Obsidian Ridge',
      x: -4,
      z: 31,
      chartX: 0.46,
      chartY: 0.82,
      radius: 11,
      discovered: false,
      note: 'Jagged volcanic rim overlooking the southern pass.',
    },
    {
      id: 'sunken_aqueduct',
      name: 'Sunken Aqueduct',
      x: -14,
      z: -28,
      chartX: 0.35,
      chartY: 0.21,
      radius: 11,
      discovered: false,
      note: 'Ruined terracotta sluices veined with Copper Ore.',
    },
    {
      id: 'sunglass_quarry',
      name: 'Sun-Glass Quarry',
      x: -30,
      z: -3,
      chartX: 0.19,
      chartY: 0.47,
      radius: 11,
      discovered: false,
      note: 'Lightning-fused fulgurite trench glowing at noon.',
    },
  ];
}

export function updateLandmarkDiscovery(landmarks = [], playerX, playerZ, onDiscover) {
  let newlyFound = null;
  for (const lm of landmarks) {
    if (!lm || lm.discovered) continue;
    if (Math.hypot(playerX - lm.x, playerZ - lm.z) <= lm.radius) {
      lm.discovered = true;
      newlyFound = lm;
      if (onDiscover) onDiscover(lm);
    }
  }
  return newlyFound;
}

export function getLandmarkById(landmarks = [], id) {
  return landmarks.find((lm) => lm.id === id) || null;
}

export function countDiscoveredLandmarks(landmarks = []) {
  return landmarks.filter((lm) => lm.discovered).length;
}
