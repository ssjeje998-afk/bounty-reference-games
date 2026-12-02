// The camera follows Ansa, leans toward the nearest danger and pulls back so it is seen before it arrives.
import * as THREE from 'three';

const TAU = Math.PI * 2;
const wrap = (a) => ((a % TAU) + TAU + Math.PI) % TAU - Math.PI;

/** createFollow(camera) -> { yaw, turn(dx), zoom(d), update(dt, { focus, threat, deck, lean }), shake(k) } */
export function createFollow(camera) {
  const at = new THREE.Vector3();
  const look = new THREE.Vector3();
  const s = { yaw: Math.PI, dist: 12.5, pitch: 0.21, pull: 0, shake: 0, height: 1.8, ready: false };
  const api = {
    get yaw() { return s.yaw; },
    set yaw(v) { s.yaw = v; },
    set pitch(v) { s.pitch = v; },
    set dist(v) { s.dist = v; },
    turn(d) { s.yaw = wrap(s.yaw + d); },
    tilt(d) { s.pitch = Math.max(0.16, Math.min(0.95, s.pitch + d)); },
    zoom(d) { s.dist = Math.max(8, Math.min(24, s.dist + d)); },
    shake(k) { s.shake = Math.min(1, s.shake + k); },
    update,
  };
  function update(dt, { focus, threat, deck, lean = 1 }) {
    let pull = 0, lx = 0, lz = 0;
    if (threat) {
      const d = Math.hypot(threat.x - focus.x, threat.z - focus.z);
      const near = Math.max(0, Math.min(1, (40 - d) / 28)) * lean;
      pull = near * 5.5;
      lx = (threat.x - focus.x) * 0.20 * near;
      lz = (threat.z - focus.z) * 0.20 * near;
    }
    const k = s.ready ? Math.min(1, dt * 2.2) : 1;
    s.pull += (pull - s.pull) * k;
    const want = look.set(focus.x + lx, focus.y + s.height + (deck ? 0.4 : 0), focus.z + lz);
    at.lerp(want, s.ready ? Math.min(1, dt * 6) : 1);
    s.ready = true;
    const d = s.dist + s.pull;
    const c = Math.cos(s.pitch), si = Math.sin(s.pitch);
    s.shake = Math.max(0, s.shake - dt * 2.6);
    const j = s.shake * s.shake * 0.35;
    camera.position.set(at.x - Math.sin(s.yaw) * c * d + (Math.random() - 0.5) * j, at.y + si * d + (Math.random() - 0.5) * j, at.z - Math.cos(s.yaw) * c * d);
    camera.lookAt(at.x, at.y + 0.6, at.z);
  }
  return api;
}
