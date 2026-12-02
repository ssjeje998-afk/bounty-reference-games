// An awning: patched sailcloth stretched over four poles, its edge cut in scallops.
import * as THREE from 'three';
import { paint, stripe } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { timberPost } from '../timber.js';

export function buildAwning() {
  const g = new THREE.Group();
  g.add(printMesh([[-0.92, -0.92, 2.0], [0.92, -0.92, 2.0], [-0.92, 0.92, 1.65], [0.92, 0.92, 1.65]].map(([x, z, h]) => timberPost(x, z, 0, h, 0.05))));
  const cloth = new THREE.PlaneGeometry(2.3, 2.3, 14, 10);
  cloth.rotateX(-Math.PI / 2);
  const p = cloth.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i);
    p.setY(i, 1.83 - z * 0.17 - (1 - (x / 1.15) ** 2) * 0.16 * (1 - (z / 1.2) ** 2) + (Math.abs(z) > 1.1 ? -Math.abs(Math.sin(x * 6)) * 0.16 : 0));
  }
  cloth.computeVertexNormals();
  paint(cloth, '#e6d7b2');
  stripe(cloth, '#cf4327', (x) => Math.floor((x + 1.2) * 2.5) % 2 === 0);
  g.add(printMesh([cloth], { side: THREE.DoubleSide }));
  return g;
}
