// THE PICTURE HALF OF THE IDEA. The lit shape the rules use is drawn straight onto the ground: a chalk-white line
// along its edge (round where nothing is in the way, cutting back along both sides of every shadow lane) and a
// warm amber wash inside it. Every open shadow lane is a hard dark wedge cut out of that wash behind the piece that
// casts it. While placing, the lane the new piece WILL open is drawn as a violet wedge before you pay for it.
import * as THREE from '../../vendor/three.module.min.js';
import { litOutline, radiusToward } from '../light/fireLightIsTheSafeGround.js';
import { fogOnTheEdge } from '../weather/fogHidesTheEdge.js';

export function buildChalkEdge(scene) {
  const rings = [0, 1, 2, 3].map(() => ringOf(scene));
  const wedge = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x241a4d, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide }));
  wedge.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9 * 3), 3));
  wedge.renderOrder = 3;
  wedge.frustumCulled = false;
  const wedgeEdge = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xb9a8ff, transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide }));
  wedgeEdge.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(5 * 18), 3));
  wedgeEdge.renderOrder = 4;
  wedgeEdge.frustumCulled = false;
  const planned = ringOf(scene);
  scene.add(wedge, wedgeEdge);
  const laneWedges = [0, 1, 2, 3].map(() => {
    const dark = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0x0a0624, transparent: true, opacity: 0.8, depthWrite: false, side: THREE.DoubleSide }));
    dark.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9 * 3), 3));
    dark.renderOrder = 3;
    dark.frustumCulled = false;
    // Its two long sides are ruled in violet, the colour everything about shadow is written in.
    const sides = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: 0xa48cff, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    sides.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12 * 3), 3));
    sides.renderOrder = 6;
    sides.frustumCulled = false;
    dark.userData.sides = sides;
    scene.add(dark, sides);
    return dark;
  });

  return {
    update(world, time) {
      const ink = fogOnTheEdge(world).edgeInk;
      const night = world.light.darkness;
      const sources = world.light.sources.filter((source) => source.kind !== 'torch' || night > 0.3);
      rings.forEach((ring, i) => {
        const source = sources[i];
        ring.line.visible = ring.wash.visible = Boolean(source) && night > 0.05;
        if (!ring.line.visible) return;
        drawRing(ring, litOutline(world, source, SAMPLES), source, source.kind === 'fire' ? 0.085 : 0.06);
        ring.line.material.opacity = (0.5 + night * 0.5) * ink * (0.9 + Math.sin(time * 5) * 0.05);
        ring.wash.material.opacity = (source.kind === 'fire' ? 0.6 : 0.42) * night * (0.96 + Math.sin(time * 9.3) * 0.04);
      });
      const lanes = night > 0.3 ? (world.lanesNow ?? []) : [];
      laneWedges.forEach((dark, i) => {
        const lane = lanes[i];
        dark.visible = dark.userData.sides.visible = Boolean(lane);
        if (!lane) return;
        const rule = dark.userData.sides.geometry.attributes.position;
        quad(rule, 0, lane.corners[1], lane.corners[2], 0.07, 0.075);
        quad(rule, 6, lane.corners[4], lane.corners[0], 0.07, 0.075);
        rule.needsUpdate = true;
        const c = lane.corners;
        const at = dark.geometry.attributes.position;
        [c[0], c[1], c[2], c[0], c[2], c[3], c[0], c[3], c[4]].forEach((p, k) => at.setXYZ(k, p.x, 0.065, p.z));
        at.needsUpdate = true;
        dark.material.opacity = 0.9 * night;
      });
      const preview = world.placing?.preview;
      wedge.visible = wedgeEdge.visible = Boolean(preview?.lane);
      planned.wash.visible = false;
      planned.line.visible = Boolean(preview) && night < 0.6;
      if (planned.line.visible) {
        // Tonight's full reach, so you can see where the edge will be while it is still day.
        const outline = [];
        for (let i = 0; i < SAMPLES; i += 1) {
          const angle = (i / SAMPLES) * Math.PI * 2;
          const reach = i % 4 < 2 ? radiusToward(preview.tonight, angle) : 0;
          outline.push({ x: preview.tonight.x + Math.cos(angle) * reach, z: preview.tonight.z + Math.sin(angle) * reach, reach });
        }
        drawRing(planned, outline, preview.tonight, 0.07, true);
        planned.line.material.opacity = 0.75;
      }
      if (preview?.lane) {
        const c = preview.lane.corners;
        const fan = [c[0], c[1], c[2], c[0], c[2], c[3], c[0], c[3], c[4]];
        const at = wedge.geometry.attributes.position;
        fan.forEach((p, i) => at.setXYZ(i, p.x, 0.07, p.z));
        at.needsUpdate = true;
        wedge.material.opacity = 0.5 + Math.sin(time * 4) * 0.1;
        const edge = wedgeEdge.geometry.attributes.position;
        for (let i = 0; i < 5; i += 1) quad(edge, i * 6, c[i], c[(i + 1) % 5], 0.06, 0.09);
        edge.needsUpdate = true;
      }
    },
  };
}

const SAMPLES = 180;

function ringOf(scene) {
  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SAMPLES * 18), 3));
  const line = new THREE.Mesh(lineGeometry, new THREE.MeshBasicMaterial({ color: 0xffe2a6, transparent: true, opacity: 1, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  line.renderOrder = 5;
  line.frustumCulled = false;
  const washGeometry = new THREE.BufferGeometry();
  washGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SAMPLES * 9), 3));
  // Gold at the flame, deep ember-orange at the edge: the wash is a pool of firelight, not a white disc.
  const glow = new Float32Array(SAMPLES * 9);
  for (let i = 0; i < SAMPLES; i += 1) glow.set([1.0, 0.56, 0.14, 0.7, 0.16, 0.02, 0.7, 0.16, 0.02], i * 9);
  washGeometry.setAttribute('color', new THREE.BufferAttribute(glow, 3));
  const wash = new THREE.Mesh(washGeometry, new THREE.MeshBasicMaterial({ color: 0xffffff, vertexColors: true, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  wash.renderOrder = 2;
  wash.frustumCulled = false;
  scene.add(line, wash);
  return { line, wash };
}

function drawRing(ring, outline, source, halfWidth, dashed = false) {
  const line = ring.line.geometry.attributes.position;
  const wash = ring.wash.geometry.attributes.position;
  for (let i = 0; i < SAMPLES; i += 1) {
    const a = outline[i];
    const b = outline[(i + 1) % SAMPLES];
    const skip = dashed && (a.reach === 0 || b.reach === 0);
    quad(line, i * 6, skip ? a : a, skip ? a : b, halfWidth, 0.06);
    wash.setXYZ(i * 3, source.x, 0.05, source.z);
    wash.setXYZ(i * 3 + 1, a.x, 0.05, a.z);
    wash.setXYZ(i * 3 + 2, b.x, 0.05, b.z);
  }
  line.needsUpdate = true;
  wash.needsUpdate = true;
}

/** Writes one flat ribbon segment (two triangles) from a to b into a position attribute. */
function quad(attribute, at, a, b, halfWidth, y) {
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const length = Math.hypot(dx, dz) || 1;
  const nx = (-dz / length) * halfWidth;
  const nz = (dx / length) * halfWidth;
  attribute.setXYZ(at, a.x + nx, y, a.z + nz);
  attribute.setXYZ(at + 1, a.x - nx, y, a.z - nz);
  attribute.setXYZ(at + 2, b.x + nx, y, b.z + nz);
  attribute.setXYZ(at + 3, a.x - nx, y, a.z - nz);
  attribute.setXYZ(at + 4, b.x - nx, y, b.z - nz);
  attribute.setXYZ(at + 5, b.x + nx, y, b.z + nz);
}
