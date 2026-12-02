// A printed flame: three nested tongues, vermilion to pale yellow, that flicker by turning and stretching.
import * as THREE from 'three';
import { sheet } from '../render/shapes/sheet.js';
import { glow } from '../render/lights/glow.js';

const TONGUE = [[0, 1], [0.16, 0.66], [0.3, 0.34], [0.26, 0.1], [0.1, 0], [-0.1, 0], [-0.26, 0.1], [-0.28, 0.36], [-0.12, 0.6], [-0.1, 0.78]];
const INKS = ['#e0451f', '#ff9a2e', '#ffe38a'];

/** buildFlame(size) -> Group; call group.userData.flicker(time) each frame. */
export function buildFlame(size = 1) {
  const g = new THREE.Group();
  const tongues = INKS.map((ink, i) => {
    const geo = sheet(TONGUE, 0.01);
    const s = size * (1 - i * 0.27);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: ink, side: THREE.DoubleSide, fog: false }));
    m.scale.set(s, s, s);
    m.position.set(0, 0, 0.02 * i);
    const twin = m.clone();
    twin.rotation.y = Math.PI / 2;
    g.add(m, twin);
    return [m, twin, s];
  });
  const halo = glow('#ff8a2a', size * 4.2);
  halo.position.y = size * 0.4;
  g.add(halo);
  g.userData.halo = halo;
  g.userData.flicker = (t) => {
    tongues.forEach(([a, b, s], i) => {
      const k = 1 + Math.sin(t * (9 + i * 3) + i * 2) * 0.12 + Math.sin(t * 17 + i) * 0.06;
      a.scale.y = s * k;
      b.scale.y = s * (2 - k);
      a.rotation.z = Math.sin(t * 7 + i) * 0.1;
      b.rotation.z = Math.cos(t * 6 + i) * 0.1;
    });
    halo.material.uniforms.uK.value = 0.9 + Math.sin(t * 11) * 0.08;
  };
  return g;
}
