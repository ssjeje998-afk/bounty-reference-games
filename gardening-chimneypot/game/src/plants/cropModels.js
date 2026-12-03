// Every crop at every growth stage as a low-poly model. buildCrop picks the builder for the crop's
// plant form; stage 0 is the same raked drill everywhere, with a seed label in the crop's colour.
import * as THREE from 'three';
import { seededRandom, setWilt, wiltNow, paint, ball, put, cachedGeo } from './parts.js';
import { ROOT_CROPS } from './roots.js';
import { LEAFY_CROPS } from './leafy.js';
import { CLIMBING_CROPS } from './climbers.js';
import { FRUITING_CROPS } from './fruiting.js';
import { TALL_CROPS } from './tall.js';
import { HERB_CROPS } from './herbs.js';
import { mergeByMaterial } from './mergeMeshes.js';

export { disposeCrop } from './mergeMeshes.js';

const BUILDERS = { ...ROOT_CROPS, ...LEAFY_CROPS, ...CLIMBING_CROPS, ...FRUITING_CROPS, ...TALL_CROPS, ...HERB_CROPS };

/** Each crop's signature colour (its seed label; the UI may reuse it for chips). */
export const CROP_COLOURS = {
  radish: '#e5376f', lettuce: '#93cc58', spinach: '#2b6a2e', carrot: '#f27b1a', beetroot: '#7a1840', scallion: '#5c9e7a',
  garlic: '#e9e0cc', pea: '#8cc25e', runnerbean: '#e8261c', tomato: '#e2302a', chilli: '#d8231a', aubergine: '#4a1f5e',
  courgette: '#f7b81c', pumpkin: '#f27a17', strawberry: '#e1233a', sunflower: '#f9c31b', marigold: '#f48a10', basil: '#56ba3b',
  chard: '#e6559a', cabbage: '#80ae9c', kale: '#2e5d3d', sweetcorn: '#f4d04a', mint: '#4b9a4a', nasturtium: '#f26a1b',
};

// Share of the cell's footprint a plant covers at each stage, so a cell reads at a glance from the
// cover camera. Climbers and tall or sprawling crops keep their own size from stage 2.
const FILL = [0, 0.36, 0.65, 0.95, 1.25];
const SELF_SIZED = { pea: 1, runnerbean: 1, tomato: 1, sunflower: 1, sweetcorn: 1, pumpkin: 1, courgette: 1.1 };

// Low leafy crops and herbs grow as a clump of plants per cell from stage 2, so a ripe bed reads full.
const CLUMPS = { lettuce: 3, spinach: 3, chard: 2, kale: 2, basil: 3, mint: 2, marigold: 2, nasturtium: 2 };
const CLUMP_SPOTS = { 2: [[-0.17, 0.03], [0.17, -0.03]], 3: [[-0.2, -0.07], [0.2, -0.06], [0.01, 0.1]] };

/** Builds n copies of a crop, offset across the cell and varied in size and turn by the seed. */
function growClump(plant, build, s, rnd, n) {
  for (const [x, z] of CLUMP_SPOTS[n]) {
    const one = new THREE.Group();
    build(one, s, rnd);
    one.position.set(x + (rnd() - 0.5) * 0.04, 0, z + (rnd() - 0.5) * 0.04);
    one.rotation.y = rnd() * Math.PI * 2;
    one.scale.setScalar(0.85 + rnd() * 0.25);
    plant.add(one);
  }
}

/** The scale that makes a built plant cover its stage's share of a 0.74 x 0.53 m cell. */
function fitToCell(plant, cropId, s) {
  if (s > 1 && SELF_SIZED[cropId]) return SELF_SIZED[cropId];
  const box = new THREE.Box3().setFromObject(plant, true), fill = ((box.max.x - box.min.x) / 0.74 + (box.max.z - box.min.z) / 0.53) / 2;
  return Math.min(2.2, Math.max(0.7, FILL[s] / Math.max(fill, 0.05)), 0.65 / Math.max(box.max.y, 0.01));
}

const hashId = (id) => [...id].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261) >>> 0;

/** A wooden label stick with its top painted in the crop's colour. */
function seedLabel(g, colour, x = 0.22) {
  const box = cachedGeo('box', () => new THREE.BoxGeometry(1, 1, 1));
  const stick = put(g, box, paint('#dcc391', 'wood')), tag = put(g, box, paint(colour, 'wood'));
  stick.position.set(x, 0.06, 0.05);
  stick.scale.set(0.02, 0.2, 0.008);
  tag.position.set(x, 0.16, 0.055);
  tag.scale.set(0.072, 0.062, 0.01);
  stick.rotation.z = tag.rotation.z = -0.08;
}

/** Stage 0: a raked mound, the drill line pressed along it, a few seeds and the label. */
function sownDrill(g, colour, rnd) {
  ball(g, [0, 0, 0], 1, paint('#73502f', 'wood'), [0.24, 0.036, 0.1]);
  ball(g, [0, 0.028, 0], 1, paint('#3b2717', 'wood'), [0.19, 0.01, 0.02]);
  for (let i = 0; i < 4; i++) ball(g, [-0.13 + i * 0.08 + rnd() * 0.02, 0.034, (rnd() - 0.5) * 0.02], 0.011, paint('#e9d6a6', 'wood'), [1, 0.7, 1], 'bead');
  seedLabel(g, colour);
}

/**
 * One crop at one growth stage (0 Sown .. 4 Ripe), origin at the soil surface centre of its cell.
 * opts: seed (varies the plant), wilt (0..1 droop and fade), cell {cw, cd} (fits the plant to the cell).
 * userData.top is the model's height, for labels.
 */
export function buildCrop(cropId, stage, opts = {}) {
  const parts = new THREE.Group(), plant = new THREE.Group(), s = Math.max(0, Math.min(4, stage | 0)), build = BUILDERS[cropId];
  const colour = CROP_COLOURS[cropId] || '#c9a66a', rnd = seededRandom(hashId(cropId) ^ Math.imul((opts.seed ?? 1) + 1, 2654435761));
  parts.add(plant);
  setWilt(opts.wilt);
  if (!build || s === 0) sownDrill(parts, colour, rnd);
  else {
    if (s > 1 && CLUMPS[cropId]) growClump(plant, build, s, rnd, CLUMPS[cropId]);
    else build(plant, s, rnd);
    plant.scale.setScalar(fitToCell(plant, cropId, s));
    if (s === 1) seedLabel(parts, colour);
  }
  const w = wiltNow(), g = mergeByMaterial(parts), cell = opts.cell;
  setWilt(0);
  g.name = `crop ${cropId} ${s}`;
  g.scale.setScalar(cell ? Math.min(1.25, Math.max(0.6, Math.min(cell.cw / 0.74, cell.cd / 0.53))) : 1);
  g.rotation.set(w * 0.08, (rnd() - 0.5) * 0.35, w * 0.1);
  g.userData = { cropId, stage: s, top: new THREE.Box3().setFromObject(g).max.y };
  return g;
}
