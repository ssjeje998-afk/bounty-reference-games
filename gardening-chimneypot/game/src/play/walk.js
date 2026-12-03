// The gardener on foot: WASD walks the tar-and-plank roof, beds and props block the way, and a clicked
// cell sends the gardener to the bed's near side before the act.
import { BEDS, BED, ROOF, PROPS } from '../sim/layout.js';
import { cellPos, bedById } from '../sim/layout.js';

const SPEED = 2.4; // metres a second
const RADIUS = 0.28;

function blockers() {
  const out = BEDS.map((b) => ({ x: b.x, z: b.z, hw: (b.w ?? BED.w) / 2, hd: (b.d ?? BED.d) / 2 }));
  for (const p of [PROPS.tank, PROPS.tank2]) out.push({ x: p.x, z: p.z, hw: p.r, hd: p.r });
  out.push({ x: PROPS.bench.x, z: PROPS.bench.z, hw: PROPS.bench.w / 2, hd: PROPS.bench.d / 2 });
  return out;
}
const BLOCKS = blockers();

function free(x, z) {
  if (x < ROOF.minX + 0.5 || x > ROOF.maxX - 0.5 || z < ROOF.minZ + 0.5 || z > ROOF.maxZ - 0.5) return false;
  return !BLOCKS.some((b) => Math.abs(x - b.x) < b.hw + RADIUS && Math.abs(z - b.z) < b.hd + RADIUS);
}

export function createWalker(start = { x: 0.6, z: 2.85 }) {
  const me = { x: start.x, z: start.z, target: null, moving: false };
  me.step = (dt, keys) => {
    let dx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    let dz = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
    if (dx || dz) me.target = null;
    else if (me.target) {
      dx = me.target.x - me.x; dz = me.target.z - me.z;
      if (Math.hypot(dx, dz) < 0.06) { const t = me.target; me.target = null; me.moving = false; t.then?.(); return; }
    }
    const len = Math.hypot(dx, dz);
    me.moving = len > 0;
    if (!len) return;
    const s = Math.min(SPEED * dt, me.target ? len : SPEED * dt);
    const nx = me.x + (dx / len) * s, nz = me.z + (dz / len) * s;
    if (me.target || free(nx, nz)) { me.x = nx; me.z = nz; }
    else if (free(nx, me.z)) me.x = nx;
    else if (free(me.x, nz)) me.z = nz;
    me.face = { x: me.x + dx, z: me.z + dz };
  };
  /** Walk to the near side of a cell's bed, then run `then`. */
  me.goTend = (bedId, cell, then) => {
    const bed = bedById[bedId], p = cellPos(bed, cell);
    const d = (bed.d ?? BED.d) / 2 + 0.38;
    const side = me.z > bed.z ? 1 : -1;
    me.target = { x: p.x + 0.25, z: bed.z + side * d, then };
    me.face = { x: p.x, z: p.z };
  };
  me.nearTank = () => Math.hypot(me.x - PROPS.tank.x, me.z - (PROPS.tank.z + PROPS.tank2.z) / 2) < 2.0;
  me.nearBench = () => Math.hypot(me.x - PROPS.bench.x, me.z - PROPS.bench.z) < 2.0 || Math.hypot(me.x - PROPS.hatch.x, me.z - PROPS.hatch.z) < 2.0;
  return me;
}
