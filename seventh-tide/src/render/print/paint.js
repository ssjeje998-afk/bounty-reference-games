// Ink a geometry: one flat vertex colour, with an optional ramp to a second colour by height.
import * as THREE from 'three';

const c = new THREE.Color();
const d = new THREE.Color();

/** paint(geo, '#b5482f') or paint(geo, '#b5482f', '#7e2c22') (low colour at the bottom, high colour at the top). */
export function paint(geo, low, high = low) {
  const pos = geo.attributes.position;
  geo.computeBoundingBox();
  const { min, max } = geo.boundingBox;
  const span = Math.max(1e-5, max.y - min.y);
  const out = new Float32Array(pos.count * 3);
  c.set(low);
  d.set(high);
  for (let i = 0; i < pos.count; i++) {
    const k = (pos.getY(i) - min.y) / span;
    out[i * 3] = c.r + (d.r - c.r) * k;
    out[i * 3 + 1] = c.g + (d.g - c.g) * k;
    out[i * 3 + 2] = c.b + (d.b - c.b) * k;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(out, 3));
  return geo;
}

/** Re-ink the vertices a test picks: stripe(geo, '#fff', (x, y, z) => y > 1). */
export function stripe(geo, colour, test) {
  const pos = geo.attributes.position;
  const col = geo.attributes.color;
  c.set(colour);
  for (let i = 0; i < pos.count; i++) {
    if (test(pos.getX(i), pos.getY(i), pos.getZ(i))) col.setXYZ(i, c.r, c.g, c.b);
  }
  col.needsUpdate = true;
  return geo;
}
