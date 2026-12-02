// One key light: the sun by day, the moon by night, with a shadow box that follows the player.
import * as THREE from 'three';

/** createKeyLight(scene) -> { set(dir, colour, intensity, focus), sky } */
export function createKeyLight(scene) {
  const key = new THREE.DirectionalLight('#ffffff', 2);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  const c = key.shadow.camera;
  c.left = -42; c.right = 42; c.top = 42; c.bottom = -42; c.near = 10; c.far = 220;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.05;
  const sky = new THREE.HemisphereLight('#ffffff', '#444444', 1);
  scene.add(key, key.target, sky);
  function set(dir, colour, intensity, focus) {
    const sx = Math.round(focus.x / 2) * 2;
    const sz = Math.round(focus.z / 2) * 2;
    key.target.position.set(sx, 0, sz);
    key.position.set(sx + dir.x * 100, Math.max(0.22, dir.y) * 100, sz + dir.z * 100);
    key.color.copy(colour);
    key.intensity = intensity;
  }
  return { key, sky, set };
}
