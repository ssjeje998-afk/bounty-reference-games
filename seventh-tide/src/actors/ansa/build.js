// Put Ansa together: one group, with every joint by name.
import * as THREE from 'three';
import { buildArm } from './arms.js';
import { buildBasket, buildTorso } from './torso.js';
import { buildCaneLamp } from './caneLamp.js';
import { buildCape } from './cape.js';
import { buildHead } from './head.js';
import { buildLeg } from './legs.js';
import { buildBrand, buildHarpoon, buildSpear } from './tools.js';
import { buildGaff, buildSling, buildSmokepot } from './toolsLate.js';
import { buildAntlerSpear, buildBolas, buildFirepot, buildWhistle } from './toolsThird.js';
import { buildGarments } from './garments.js';

/** buildAnsa() -> { root, joints } */
export function buildAnsa() {
  const root = new THREE.Group();
  const hips = new THREE.Group();
  root.add(hips);
  const legL = buildLeg(1);
  const legR = buildLeg(-1);
  hips.add(legL, legR);
  const spine = new THREE.Group();
  spine.position.y = 0.86;
  hips.add(spine);
  const upper = new THREE.Group();
  upper.position.y = -0.86;
  spine.add(upper);
  const armL = buildArm(1);
  const armR = buildArm(-1);
  const cape = buildCape();
  cape.position.set(0, 1.4, 0);
  const head = buildHead();
  head.position.set(0, 1.45, 0.02);
  const cane = buildCaneLamp();
  upper.add(buildTorso(), buildBasket(), armL, armR, cape, head, cane);
  const tools = { spear: buildSpear(false), ironspear: buildSpear(true), harpoon: buildHarpoon(), brand: buildBrand(), sling: buildSling(), gaff: buildGaff(), smokepot: buildSmokepot(), antlerspear: buildAntlerSpear(), bolas: buildBolas(), firepot: buildFirepot(), whistle: buildWhistle() };
  for (const t of Object.values(tools)) { t.visible = false; armR.userData.grip.add(t); }
  root.scale.setScalar(1.14);
  const garments = buildGarments({ upper, armL, armR, legL, legR });
  return { root, garments, joints: { hips, spine, upper, legL, legR, armL, armR, cape, head, cane, tools } };
}
