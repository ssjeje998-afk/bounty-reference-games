// Four real lamps handed each frame to the nearest burning lights.
import * as THREE from 'three';

/** createLampPool(scene, count) -> { assign(list of {x,y,z,r,k,ink}, focus, time) } */
export function createLampPool(scene, count = 4) {
  const lamps = Array.from({ length: count }, () => {
    const l = new THREE.PointLight('#ffb257', 0, 14, 1.6);
    scene.add(l);
    return l;
  });
  function assign(list, focus, time) {
    const near = list.slice().sort((a, b) => Math.hypot(a.x - focus.x, a.z - focus.z) - Math.hypot(b.x - focus.x, b.z - focus.z));
    lamps.forEach((l, i) => {
      const s = near[i];
      if (!s) { l.intensity = 0; return; }
      const flick = 1 + Math.sin(time * 9 + i * 4) * 0.05 + Math.sin(time * 23 + i) * 0.03;
      l.position.set(s.x, s.y, s.z);
      l.color.set(s.ink || '#ffb257');
      l.distance = s.r * 1.5;
      l.intensity = 26 * s.k * flick;
    });
  }
  return { assign };
}
