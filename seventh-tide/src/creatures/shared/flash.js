// The white-hot hit flash: every mesh of a creature swaps to one shared bare-paper ink and back.
import * as THREE from 'three';

let paper = null;
const hot = () => (paper ||= new THREE.MeshBasicMaterial({ color: '#fff4dc', fog: false }));

/** flasher(root) -> (on) => void ; only touches materials when the state changes */
export function flasher(root) {
  const meshes = [];
  root.traverse((o) => { if (o.isMesh) meshes.push([o, o.material]); });
  let lit = false;
  return (on) => {
    if (on === lit) return;
    lit = on;
    for (const [m, own] of meshes) m.material = on ? hot() : own;
  };
}
