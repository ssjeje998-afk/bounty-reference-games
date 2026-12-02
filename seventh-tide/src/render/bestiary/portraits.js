// The bestiary's plates: each creature's own model, posed and printed once on a small page through the same press.
import * as THREE from 'three';
import { MODELS } from '../../creatures/models.js';
import { printUniforms } from '../print/material.js';
import { createInkPass } from '../post/inkPass.js';

// How each one sits for its plate: turn, mode, seconds in it, and for the awkward ones where to look, how wide, and the light.
const SITTING = {
  longshank: [0.75, 'stalk', 0.6], falselamp: [0.7, 'strike', 0.3], rakecrab: [0.45, 'stalk', 0.5], brinehound: [0.95, 'tell', 1.0],
  siftworm: [0.4, 'strike', 0.3], plucker: [0.5, 'roam', 0.4], undertow: [0.45, 'stalk', 1.0, { at: [1.4, 4.0, 3], span: 11.5 }], ebbstag: [0.95, 'idle', 0.4],
  mudskip: [1.15, 'idle', 0.2], tidebell: [0.3, 'roam', 0.5], ropefish: [0.6, 'strike', 0.25], hermit: [0.5, 'stalk', 0.4],
  dartshoal: [0.9, 'strike', 0.2], fogwalker: [0.45, 'stalk', 0.8, { at: [0.1, 3, 0], span: 3.6, sun: 3.0, sky: 2.2 }], moonmoth: [0.9, 'roam', 0.6, { at: [0, 1.5, 0], span: 1.7 }], keener: [0.6, 'tell', 0.5],
};
const SKY = { top: '#3a5f9a', low: '#f0c08a' };

/** createPortraits(renderer, w, h) -> { plate(kind) -> canvas } printed on first asking, then kept. */
export function createPortraits(renderer, w = 368, h = 200) {
  const kept = {};
  const scene = new THREE.Scene();
  const sky = new THREE.HemisphereLight('#c9d6f0', '#8a6a88', 1.9);
  scene.add(sky);
  const sun = new THREE.DirectionalLight('#ffe2b4', 2.6);
  sun.position.set(-3, 5, 4);
  scene.add(sun);
  const cam = new THREE.PerspectiveCamera(24, w / h, 0.1, 200);
  const ink = createInkPass(w, h);
  ink.uniforms.uMargin.value = 0;
  ink.uniforms.uLine.value = 1;
  const page = new THREE.WebGLRenderTarget(w, h);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShaderMaterial({
    uniforms: { uTop: { value: new THREE.Color(SKY.top) }, uLow: { value: new THREE.Color(SKY.low) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy / 200.0, 0.9999, 1.0); }',
    fragmentShader: 'varying vec2 vUv; uniform vec3 uTop, uLow; void main(){ gl_FragColor = vec4(mix(uLow, uTop, smoothstep(0.25, 0.95, vUv.y)), 1.0); }', depthWrite: false,
  }));
  back.frustumCulled = false;
  back.renderOrder = -10;
  scene.add(back);

  /** Stand back just far enough for the whole of it. */
  function frame(root, { at, span: wide }) {
    root.updateMatrixWorld(true);
    const box = new THREE.Box3();
    const part = new THREE.Box3();
    root.traverseVisible((o) => { if (o.isMesh && o.material.blending !== THREE.AdditiveBlending) box.union(part.setFromObject(o, true)); });
    const mid = box.getCenter(new THREE.Vector3());
    const size3 = box.getSize(new THREE.Vector3());
    if (at) mid.set(...at);
    const span = wide || Math.max(size3.y, size3.x * h / w, size3.z * 0.42) * 0.98;
    const d = span / (2 * Math.tan((12 * Math.PI) / 180)) + size3.z * 0.35;
    cam.position.set(mid.x, mid.y + span * 0.06, mid.z + d);
    cam.near = Math.max(0.1, d - span * 2);
    cam.far = d + span * 3;
    cam.updateProjectionMatrix();
    cam.lookAt(mid.x, mid.y, mid.z);
    cam.updateMatrixWorld();
  }

  function plate(kind) {
    if (kept[kind]) return kept[kind];
    if (!MODELS[kind] || !SITTING[kind]) return null;
    const [yaw, mode, at, own = {}] = SITTING[kind];
    const m = MODELS[kind]();
    const c = { id: 3, kind, x: 0, y: 0, z: 0, yaw, hp: 10, max: 10, mode: 'idle', modeT: 0, tell: null, flash: 0, stagger: 0, speed: 0.6, load: null };
    const env = { waterY: -0.02, groundY: -2, night: 0.2 };
    m.root.rotation.y = yaw;
    scene.add(m.root);
    for (let i = 0; i < (own.warm || 60); i++) m.update(c, 1 / 30, i / 30, env);
    c.mode = mode;
    if (mode === 'tell') c.tell = { t: 0, dur: 1, shape: 'circle', r: 2, x: 0, z: 0 };
    const n = Math.max(2, Math.round(at * 30));
    for (let i = 0; i < n; i++) { c.modeT = i / 30; if (c.tell) c.tell.t = Math.min(1, i / n); m.update(c, 1 / 30, 2 + i / 30, env); }
    frame(m.root, own);
    sun.intensity = own.sun || 2.6;
    sky.intensity = own.sky || 1.9;
    const wasWater = printUniforms.uWaterY.value;
    printUniforms.uWaterY.value = -50;
    const target = renderer.getRenderTarget();
    renderer.setRenderTarget(ink.target);
    renderer.clear();
    renderer.render(scene, cam);
    const px = new Uint8Array(w * h * 4);
    renderer.setRenderTarget(page);
    ink.drawTo(renderer, cam, new THREE.Color('#141a38'));
    renderer.readRenderTargetPixels(page, 0, 0, w, h, px);
    renderer.setRenderTarget(target);
    printUniforms.uWaterY.value = wasWater;
    scene.remove(m.root);
    kept[kind] = toCanvas(px, w, h);
    return kept[kind];
  }
  return { plate };
}

function toCanvas(px, w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) img.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4);
  ctx.putImageData(img, 0, 0);
  return c;
}
