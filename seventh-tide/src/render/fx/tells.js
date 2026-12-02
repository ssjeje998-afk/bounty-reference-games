// Attack tells painted on the ground or the water: a vermilion shape that fills as the blow winds up.
import * as THREE from 'three';
import { printUniforms } from '../print/material.js';

const VERT = 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const FRAG = [
  'varying vec2 vP; uniform float uK, uArc, uShape, uW, uTime;',
  'void main(){ float a = 0.0; float edge = 0.0; float fill = 0.0;',
  '  if (uShape < 0.5) { float d = length(vP); if (d > 1.0) discard; edge = step(0.93, d); fill = step(d, uK); }',
  '  else if (uShape < 1.5) { float d = length(vP); float an = abs(atan(vP.x, vP.y)); if (d > 1.0 || an > uArc * 0.5) discard; edge = max(step(0.94, d), step(uArc * 0.5 - 0.05 / max(d, 0.05), an)); fill = step(d, uK); }',
  '  else { if (abs(vP.x) > uW || vP.y < 0.0 || vP.y > 1.0) discard; edge = max(step(uW * 0.82, abs(vP.x)), step(0.97, vP.y)); fill = step(vP.y, uK); }',
  '  float hatch = uShape > 1.5 ? step(0.5, fract(vP.y * 7.0 - abs(vP.x) / max(uW, 0.01) * 0.75 - uTime * 0.9)) : step(0.55, fract((vP.x + vP.y) * 13.0));',
  '  a = max(edge * 0.95, fill * (0.52 + 0.30 * hatch));',
  '  a = max(a, 0.18 + step(1.5, uShape) * (0.18 + 0.30 * hatch));',
  '  gl_FragColor = vec4(mix(mix(vec3(0.78, 0.10, 0.06), vec3(0.98, 0.30, 0.16), hatch), vec3(1.0, 0.66, 0.40), edge), a); }',
].join('\n');
const SHAPE = { circle: 0, cone: 1, line: 2 };

/** createTells(scene) -> { update(run, heightAt) } */
export function createTells(scene) {
  const pool = [];
  const geo = new THREE.PlaneGeometry(2, 2);
  function slot(i) {
    if (pool[i]) return pool[i];
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 }, uArc: { value: 1 }, uShape: { value: 0 }, uW: { value: 0.1 }, uTime: printUniforms.uTime }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, depthTest: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    m.rotation.order = 'YXZ';
    m.rotation.x = Math.PI / 2;
    m.renderOrder = 3;
    m.layers.set(1);
    scene.add(m);
    pool[i] = m;
    return m;
  }
  function update(run, heightAt) {
    let n = 0;
    for (const c of run.creatures) {
      const t = c.tell;
      if (!t) continue;
      const m = slot(n++);
      m.visible = true;
      m.position.set(t.x, heightAt(t.x, t.z) + 0.07, t.z);
      m.rotation.y = t.yaw || 0;
      m.scale.set(t.r, t.r, 1);
      const u = m.material.uniforms;
      u.uK.value = Math.min(1, t.t / Math.max(0.01, t.dur));
      u.uArc.value = t.arc || 1.2;
      u.uShape.value = SHAPE[t.shape] ?? 0;
      u.uW.value = Math.min(0.6, (t.arc || 1.2) / 2 / t.r);
    }
    for (let i = n; i < pool.length; i++) pool[i].visible = false;
  }
  return { update };
}
