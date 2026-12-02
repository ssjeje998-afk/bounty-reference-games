import { BALANCE } from '../config/balance.js';

export function createFogOfWarMap(gridSize = 32) {
  const cells = new Uint8Array(gridSize * gridSize);
  const map = {
    gridSize,
    cells,
    trail: [{ x: 0, z: 0 }],
    chartedPct: 0,
  };
  revealFogAt(map, 0, 0, 14);
  return map;
}

export function worldToGrid(x, z, gridSize = 32) {
  const span = BALANCE.arenaRadius * 2;
  const nx = Math.max(0, Math.min(0.999, (x + BALANCE.arenaRadius) / span));
  const nz = Math.max(0, Math.min(0.999, (z + BALANCE.arenaRadius) / span));
  return {
    gx: Math.floor(nx * gridSize),
    gz: Math.floor(nz * gridSize),
    nx,
    nz,
  };
}

export function revealFogAt(map, worldX, worldZ, radiusWorld = 10) {
  if (!map?.cells) return 0;
  const size = map.gridSize;
  const cellWorld = (BALANCE.arenaRadius * 2) / size;
  const center = worldToGrid(worldX, worldZ, size);
  const radCells = Math.ceil(radiusWorld / cellWorld);
  let newlyRevealed = 0;

  for (let dz = -radCells; dz <= radCells; dz++) {
    for (let dx = -radCells; dx <= radCells; dx++) {
      const gx = center.gx + dx;
      const gz = center.gz + dz;
      if (gx < 0 || gz < 0 || gx >= size || gz >= size) continue;
      if (dx * dx + dz * dz > radCells * radCells + 0.5) continue;
      const idx = gz * size + gx;
      if (map.cells[idx] === 0) {
        map.cells[idx] = 1;
        newlyRevealed += 1;
      }
    }
  }
  map.chartedPct = getChartedPercent(map);
  return newlyRevealed;
}

export function recordTrailPoint(map, x, z, minStep = 3.2) {
  if (!map?.trail) return;
  const last = map.trail[map.trail.length - 1];
  if (!last || Math.hypot(x - last.x, z - last.z) >= minStep) {
    map.trail.push({ x: Number(x.toFixed(1)), z: Number(z.toFixed(1)) });
    if (map.trail.length > 160) map.trail.shift();
  }
}

export function getChartedPercent(map) {
  if (!map?.cells?.length) return 0;
  let seen = 0;
  for (let i = 0; i < map.cells.length; i++) {
    if (map.cells[i] > 0) seen += 1;
  }
  return Math.round((seen / map.cells.length) * 100);
}

export function seedChartedProgress(map) {
  if (!map) return;
  const waypoints = [
    { x: 0, z: 0, r: 16 },
    { x: 18, z: 4, r: 12 },
    { x: 28, z: 10, r: 11 },
    { x: 12, z: -22, r: 12 },
    { x: -16, z: -26, r: 12 },
    { x: -29, z: -6, r: 12 },
    { x: -24, z: 18, r: 11 },
    { x: 4, z: 26, r: 11 },
    { x: -8, z: 12, r: 10 },
  ];
  map.trail = [{ x: 0, z: 0 }];
  for (const wp of waypoints) {
    revealFogAt(map, wp.x, wp.z, wp.r);
    map.trail.push({ x: wp.x, z: wp.z });
  }
  map.trail.push({ x: 0, z: 0 });
  map.chartedPct = Math.max(82, getChartedPercent(map));
}
