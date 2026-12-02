// A lamp line on a deck edge (at z = 1): five little lamps sagging on a cord between two posts.
import * as THREE from 'three';
import { sheet } from '../../render/shapes/sheet.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { buildLamp } from '../../actors/ansa/caneLamp.js';
import { PROP } from '../inks.js';
import { timberPost } from '../timber.js';

const TOP = 2.05;
const sag = (x) => TOP - 0.36 * (1 - (x / 0.95) ** 2);

export function buildLampline() {
  const cord = Array.from({ length: 9 }, (_, i) => [-0.95 + i * 0.2375, sag(-0.95 + i * 0.2375), 1]);
  const parts = [timberPost(-0.95, 1, 0, TOP + 0.16, 0.06), timberPost(0.95, 1, 0, TOP + 0.16, 0.06), paint(tube(cord, 0.02, { seg: 16, sides: 5 }), PROP.rope)];
  for (let i = 0; i < 4; i++) {
    const x = -0.57 + i * 0.38;
    parts.push(place(paint(sheet([[-0.09, 0], [0.09, 0], [0, -0.24]], 0.012), i % 2 ? PROP.cloth : PROP.thatch), { at: [x, sag(x), 1] }));
  }
  const g = new THREE.Group();
  g.add(printMesh(parts));
  const lamps = [-0.76, -0.38, 0, 0.38, 0.76].map((x) => {
    const l = buildLamp(0.6);
    l.position.set(x, sag(x) - 0.02, 1);
    g.add(l);
    return l;
  });
  g.userData = { lamps, lamp: lamps[2], light: { x: 0, y: 1.5, z: 1.1, r: 5, k: 0.7 } };
  return g;
}
