// Keeps the 3D plants in step with the garden: when a cell's crop, stage or wilt changes, its model is
// rebuilt in place, so growth shows the moment a night passes.
import { buildCrop, disposeCrop } from '../plants/cropModels.js';
import { cellPos, bedById } from '../sim/layout.js';
import { cropById } from '../sim/cropBook.js';
import { stage } from '../sim/garden.js';
import { hashKey } from '../sim/rng.js';

export function createPlantSync(scene, beds) {
  const live = new Map();
  function sync(g) {
    for (const [key, c] of Object.entries(g.cells)) {
      const st = stage(c);
      const wilt = c.dead ? 1 : Math.round(c.wilt * 4) / 4;
      const sig = c.crop ? `${c.crop}:${st}:${wilt}` : '';
      const cur = live.get(key);
      if ((cur?.sig ?? '') === sig) continue;
      if (cur) { scene.remove(cur.group); disposeCrop(cur.group); }
      if (!sig) { live.delete(key); continue; }
      const p = cellPos(bedById[c.bed], c.i);
      const group = buildCrop(c.crop, st, { seed: hashKey(key), wilt, cell: { cw: p.cw, cd: p.cd } });
      group.position.copy(beds.cellAnchor(c.bed, c.i));
      scene.add(group);
      live.set(key, { sig, group });
    }
    // Each cell's soil shows the water it holds; the bed's cutaway shows the water line under them all.
    for (const c of Object.values(g.cells)) {
      const crop = c.crop ? cropById[c.crop] : null;
      const w = Math.round(c.water * 50) / 50;
      if (c.shownWater === w) continue;
      c.shownWater = w;
      beds.setCellWetness(c.bed, c.i, w, !!crop && c.water > crop.water[1]);
    }
  }
  return { sync, groupOf: (key) => live.get(key)?.group ?? null };
}
