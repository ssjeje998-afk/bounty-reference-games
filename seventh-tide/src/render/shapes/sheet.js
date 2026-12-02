// Flat shapes cut from paper: feathers, fins, flags, capes, leaves.
import * as THREE from 'three';

/** sheet([[x,y], ...], depth): an extruded outline in the xy plane, centred on z. */
export function sheet(outline, depth = 0.03) {
  const s = new THREE.Shape();
  outline.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth / 2);
  g.deleteAttribute('uv');
  return g;
}

/** A hanging cloth bent about the y axis (top edge at y = 0, hem at y = -h): capes, skirts, awnings. */
export function drape(w, h, { flare = 0.4, bend = 1.2, cols = 8, rows = 5, wave = 0.04 } = {}) {
  const g = new THREE.PlaneGeometry(1, 1, cols, rows);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i);
    const v = 0.5 - p.getY(i);
    const ww = w * (1 + flare * v);
    const a = u * bend;
    const r = ww / bend;
    p.setXYZ(i, Math.sin(a) * r, -h * v, (Math.cos(a) - 1) * r * 0.9 - v * 0.05 + Math.sin(u * 14) * wave * v);
  }
  g.computeVertexNormals();
  return g;
}
