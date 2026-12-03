// Crop thumbnails for the HUD and the crop book: each model rendered once on a soil patch by a small
// offscreen renderer, cropped to fit, cached as a transparent PNG data URL.
import * as THREE from 'three';
import { buildCrop, disposeCrop } from './cropModels.js';

const thumbs = new Map();
let studio = null;

function makeStudio() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  const scene = new THREE.Scene(), sun = new THREE.DirectionalLight('#fff0d4', 2.4);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.9, 0.05, 28), new THREE.MeshLambertMaterial({ color: '#5e3f28' }));
  renderer.setClearColor(0x000000, 0);
  sun.position.set(2, 4, 3);
  soil.position.y = -0.026;
  scene.add(new THREE.HemisphereLight('#fff6e2', '#7a6548', 2.4), sun, soil);
  return { renderer, scene, soil, camera: new THREE.PerspectiveCamera(24, 1, 0.01, 60) };
}

/** PNG data URL of a crop at a stage, px square (rendered at up to 2x for crisp chips). */
export function cropThumb(cropId, stage, px = 96) {
  const key = `${cropId} ${stage} ${px}`;
  if (thumbs.has(key)) return thumbs.get(key);
  studio ??= makeStudio();
  const { renderer, scene, soil, camera } = studio, plant = buildCrop(cropId, stage, { seed: 3 });
  plant.rotation.set(0, 0, 0);
  scene.add(plant);
  const box = new THREE.Box3().setFromObject(plant), size = box.getSize(new THREE.Vector3()), r = Math.max(0.14, Math.max(size.x, size.z) * 0.5);
  soil.scale.set(r, 1, r * 0.8);
  soil.updateMatrixWorld();
  box.expandByObject(soil);
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  camera.clearViewOffset();
  camera.position.copy(sphere.center).addScaledVector(new THREE.Vector3(0.3, 0.55, 1).normalize(), sphere.radius * 4.8);
  camera.lookAt(sphere.center);
  camera.updateMatrixWorld();
  // Crop the view to the model's projected bounds so every thumb is filled edge to edge.
  const lo = new THREE.Vector2(1, 1), hi = new THREE.Vector2(-1, -1), v = new THREE.Vector3();
  for (let i = 0; i < 8; i++) {
    v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
    lo.min(v);
    hi.max(v);
  }
  const res = Math.round(px * Math.min(2, globalThis.devicePixelRatio || 1)), span = Math.max(hi.x - lo.x, hi.y - lo.y) * 0.54 * res;
  camera.setViewOffset(res, res, ((lo.x + hi.x) / 2 + 1) * 0.5 * res - span / 2, (1 - (lo.y + hi.y) / 2) * 0.5 * res - span / 2, span, span);
  renderer.setSize(res, res, false);
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/png');
  scene.remove(plant);
  disposeCrop(plant);
  thumbs.set(key, url);
  return url;
}
