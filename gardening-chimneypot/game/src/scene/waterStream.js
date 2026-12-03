// Water from the can's rose: a fanning arc of droplets round a glassy core, a splash where it lands, and a dark
// wet ring that spreads on the soil while you pour and fades after.
import * as THREE from 'three';

const N = 90, SPLASH = 18;

/** Returns { set(from, to, on), update(dt) }. */
export function createWaterStream(scene) {
  const g = new THREE.Group(), glass = { roughness: 0.08, transparent: true };
  scene.add(g);
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), new THREE.MeshStandardMaterial({ color: 0xd8f0ff, emissive: 0x5aa8e8, emissiveIntensity: 0.55, opacity: 0.9, ...glass }), N + SPLASH);
  const coreMat = new THREE.MeshStandardMaterial({ color: 0xcfeaff, emissive: 0x3d8fd6, emissiveIntensity: 0.4, depthWrite: false, ...glass });
  const core = new THREE.Mesh(new THREE.BufferGeometry(), coreMat);
  const ring = new THREE.Mesh(new THREE.CircleGeometry(1, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x140b06, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  drops.frustumCulled = false;
  g.add(drops, core, ring);

  const seeds = Array.from({ length: N + SPLASH }, () => [Math.random(), Math.random() * 2 - 1, Math.random() * 2 - 1, 0.7 + Math.random() * 0.6]);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), curve = new THREE.QuadraticBezierCurve3(A, new THREE.Vector3(), B);
  const p = new THREE.Vector3(), tan = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), o = new THREE.Object3D();
  let on = false, flow = 0, wet = 0, time = 0, key = '';

  /** Pour from `from` (the rose) to `to` (the soil); on = false lets it trail off. */
  function set(from, to, isOn = true) {
    on = isOn;
    const k = [from.x, from.y, from.z, to.x, to.z].map((v) => v.toFixed(2)).join();
    if (!on || k === key || from.distanceTo(to) < 0.05) return;
    key = k;
    A.copy(from); B.copy(to);
    curve.v1.set(A.x + (B.x - A.x) * 0.45, Math.max(A.y, B.y) + 0.05, A.z + (B.z - A.z) * 0.45);
    core.geometry.dispose();
    core.geometry = new THREE.TubeGeometry(curve, 16, 0.016, 6, false);
    ring.position.set(B.x, B.y + 0.012, B.z);
    side.subVectors(B, A).setY(0).normalize().cross(new THREE.Vector3(0, 1, 0));
    up.crossVectors(side, tan.subVectors(B, A).normalize());
  }

  function update(dt) {
    time += dt;
    flow += ((on ? 1 : 0) - flow) * Math.min(1, dt * 6);
    wet = on ? Math.min(1, wet + dt * 0.5) : Math.max(0, wet - dt * 0.08);
    g.visible = flow > 0.02 || wet > 0.01;
    ring.scale.setScalar(0.06 + 0.16 * wet);
    ring.material.opacity = 0.4 * wet;
    core.visible = drops.visible = flow > 0.02;
    coreMat.opacity = 0.5 * flow;
    if (!drops.visible) return;
    seeds.forEach(([s0, a, b, sz], i) => {
      if (i < N) {
        const u = (s0 + time * 1.7) % 1, spread = 0.015 + u * 0.12, r = 0.016 * sz * flow;
        curve.getPoint(u, p).addScaledVector(side, a * spread).addScaledVector(up, b * spread * 0.5);
        curve.getTangent(u, tan);
        o.position.copy(p);
        o.lookAt(p.x + tan.x, p.y + tan.y, p.z + tan.z);
        o.scale.set(r, r, r * 2.6);
      } else {
        const v = (s0 + time * 2.4) % 1, ang = ((i - N) / SPLASH) * Math.PI * 2 + a, rad = 0.04 + v * 0.14;
        o.position.set(B.x + Math.cos(ang) * rad, B.y + 0.02 + Math.sin(v * Math.PI) * 0.09 * sz, B.z + Math.sin(ang) * rad);
        o.scale.setScalar(0.012 * flow * (1 - v * 0.5));
      }
      o.updateMatrix();
      drops.setMatrixAt(i, o.matrix);
    });
    drops.instanceMatrix.needsUpdate = true;
  }
  return { set, update };
}
