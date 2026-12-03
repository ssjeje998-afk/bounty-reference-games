// Which bed cell is under the mouse: a ray from the camera meets each bed's soil plane, and the hit is
// turned into a cell index from the bed's rows and columns.
import * as THREE from 'three';
import { BEDS, BED, cellCount } from '../sim/layout.js';
import { cellKey } from '../sim/garden.js';

const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const hit = new THREE.Vector3();

export function cellUnderPointer(camera, canvas, clientX, clientY) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  let best = null;
  for (const bed of BEDS) {
    const h = (bed.h ?? BED.h) - 0.04;
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -h);
    if (!ray.ray.intersectPlane(plane, hit)) continue;
    const w = bed.w ?? BED.w, d = bed.d ?? BED.d;
    const lx = hit.x - (bed.x - w / 2), lz = hit.z - (bed.z - d / 2);
    if (lx < 0 || lz < 0 || lx > w || lz > d) continue;
    const cols = bed.cols ?? BED.cols, rows = bed.rows ?? BED.rows;
    const cell = Math.min(rows - 1, Math.floor((lz / d) * rows)) * cols + Math.min(cols - 1, Math.floor((lx / w) * cols));
    const dist = hit.distanceTo(camera.position);
    if (cell < cellCount(bed) && (!best || dist < best.dist)) best = { key: cellKey(bed.id, cell), bed: bed.id, cell, dist };
  }
  return best;
}
