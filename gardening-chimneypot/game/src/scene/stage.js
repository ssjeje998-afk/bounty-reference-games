// The renderer, camera views, sun, sky and weather of the rooftop world, plus world → screen projection for tags.
import * as THREE from 'three';
import { sunDir } from '../sim/sunPath.js';
import { bedById } from '../sim/layout.js';
import { createInkPass } from './inkPass.js';

// Camera poses: azimuth the camera sits at (deg, 180 = due south), pitch down, distance, look-at, fov.
// The cover looks from the south-south-east: A2, A3, B2 and B3 fill the HUD's open window (x 150–585,
// y 130–380 of 768×480) at about 45 px a metre, with the tower's morning shadow sweeping in over A3/A2.
const VIEWS = {
  cover: { az: 162, pitch: 34, dist: 10.6, at: [1.9, 0.4, 0.45], fov: 40 },
  harvest: { az: 160, pitch: 32, dist: 8.2, at: [1.6, 0.5, 1.0], fov: 40 }, // in close over B2 and B3 at picking time
  hero: { az: 162, pitch: 33, dist: 9.4, at: [1.0, 0.45, 0.5], fov: 40 }, // the cover with the beds filling the frame
  hero2: { az: 163, pitch: 34, dist: 8.5, at: [1.3, 0.45, 0.7], fov: 40 }, // a step closer still
  wide: { az: 225, pitch: 26, dist: 30, at: [1.5, 3, 0], fov: 46 },
};
const COVER_ASPECT = 1.6;

const SKY_FS = `uniform vec3 top, hor, glow, sunD; uniform float cover, time; varying vec3 vD;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
  return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main(){
  vec3 d = normalize(vD); float y = max(d.y, 0.), s = max(dot(d, sunD), 0.);
  vec3 c = mix(hor, top, pow(y, 0.6)) + glow * (pow(s, 6.) * 0.35 + pow(s, 900.) * 3.);
  vec2 uv = d.xz / (y + 0.08) * 0.9 + vec2(time * 0.004, 0.);
  float f = n(uv) * 0.55 + n(uv * 2.3) * 0.3 + n(uv * 5.1) * 0.15;
  float cl = smoothstep(0.62 - cover * 0.45, 0.9 - cover * 0.3, f) * smoothstep(0., 0.12, d.y);
  gl_FragColor = vec4(mix(c, mix(vec3(1., .98, .95), hor * 0.9, cover * 0.6) * (0.92 + 0.12 * s), cl * 0.9), 1.);
#ifdef INK
  gl_FragColor.rgb = pow(gl_FragColor.rgb, vec3(2.2)) * 0.8; // the ink pass tone-maps and encodes afterwards
#endif
}`;
const INK = typeof location !== 'undefined' && /[?&]ink=1\b/.test(location.search);

/** Renderer, sky, sun and camera for the roof; main.js drives the returned handles every frame. */
export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, 1.6, 0.2, 600);
  scene.fog = new THREE.Fog(0xd8e4e8, 34, 170);
  const col = (hex) => new THREE.Color(hex), mix = (a, b, t) => col(a).lerp(col(b), t);

  const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, fragmentShader: SKY_FS, defines: INK ? { INK: 1 } : {},
    vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = (projectionMatrix * modelViewMatrix * vec4(position, 1.)).xyww; }',
    uniforms: Object.fromEntries(['top', 'hor', 'glow', 'sunD', 'cover', 'time'].map((k, i) => [k, { value: i < 3 ? col(0) : i < 4 ? new THREE.Vector3() : 0 }])),
  }));
  sky.frustumCulled = false;
  scene.add(sky);

  // A soft sky-to-ground gradient as the environment, so copper, enamel and wet soil catch some sky.
  const env = new THREE.Scene(), eg = new THREE.SphereGeometry(10, 24, 12), ep = eg.attributes.position, ec = [];
  for (let i = 0; i < ep.count; i++) {
    const y = ep.getY(i) / 10, c = y > 0 ? mix(0xf6e8cf, 0x8fc0ea, Math.sqrt(y)) : col(0x8a7666);
    ec.push(c.r, c.g, c.b);
  }
  eg.setAttribute('color', new THREE.Float32BufferAttribute(ec, 3));
  env.add(new THREE.Mesh(eg, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(env, 0.04).texture;

  const hemi = new THREE.HemisphereLight(0xcfe4ff, 0xa08670, 1.2), sun = new THREE.DirectionalLight(0xfff0dc, 3.2);
  const focus = new THREE.Vector3(0.5, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  sun.shadow.bias = -0.00025;
  sun.shadow.normalBias = 0.025;
  sun.target.position.copy(focus);
  scene.add(hemi, sun, sun.target);

  // Rain: a sheet of streaks that slides down and wraps.
  const streaks = [];
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 30 - 12, y = Math.random() * 24, z = Math.random() * 22 - 9;
    streaks.push(x, y, z, x - 0.04, y - 0.45, z + 0.06);
  }
  const rain = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(streaks, 3)),
    new THREE.LineBasicMaterial({ color: 0xdfe8f2, transparent: true, opacity: 0.55 }));
  rain.frustumCulled = false;
  scene.add(rain);

  // Tight shadow frustum round the roof (casters like the tower share the receivers' light-space footprint).
  const corners = [];
  for (const x of [-9, 9]) for (const y of [-0.2, 3]) for (const z of [-6, 6]) corners.push(new THREE.Vector3(x, y, z));
  function fitShadow() {
    const cam = sun.shadow.camera, box = new THREE.Box3();
    cam.position.copy(sun.position); cam.lookAt(focus); cam.updateMatrixWorld();
    for (const c of corners) box.expandByPoint(c.clone().applyMatrix4(cam.matrixWorldInverse));
    Object.assign(cam, { left: box.min.x - 0.5, right: box.max.x + 0.5, bottom: box.min.y - 0.5, top: box.max.y + 0.5, near: 1, far: 140 });
    cam.updateProjectionMatrix();
  }

  /** Light, sky and haze for a day (0..111), an hour and a weather id ('sun'|'cloud'|'rain'|'storm'|...). */
  function setSun(dayOfYear, hour, w = 'sun') {
    const d = sunDir(dayOfYear, hour), S = THREE.MathUtils.smoothstep, u = sky.material.uniforms;
    const day = S(d.elevation, -4, 10), gold = 1 - S(d.elevation, 4, 56); // golden well into the morning
    const wet = w === 'rain' || w === 'storm' ? 1 : w === 'cloud' ? 0.45 : 0;
    sun.position.set(focus.x + d.x * 60, Math.max(d.y, 0.02) * 60, focus.z + d.z * 60);
    sun.color.copy(mix(0xffe4bd, 0xffa862, gold));
    sun.intensity = 4.2 * day * (1 - wet * 0.9);
    hemi.color.copy(mix(mix(0xbcd6ff, 0xf0c8a0, gold * 0.5).getHex(), 0xb4bcc6, wet));
    hemi.groundColor.copy(mix(0x9a7e68, 0x5e554f, wet));
    hemi.intensity = (0.28 + 0.6 * day) * (1 + wet * 0.8);
    scene.environmentIntensity = (0.12 + 0.28 * day) * (1 + wet);
    const top = mix(mix(0x4f93d8, 0x5a78b8, gold).getHex(), 0x8a96a3, wet), hor = mix(mix(0xd7e8f0, 0xf4d3a6, gold).getHex(), 0xbcc3c8, wet);
    if (day < 0.05) { top.setHex(0x1b2540); hor.setHex(0x3b4466); }
    u.top.value.setHex(top.getHex(), THREE.LinearSRGBColorSpace); // the sky shader writes display colours as-is
    u.hor.value.setHex(hor.getHex(), THREE.LinearSRGBColorSpace);
    u.glow.value.setRGB(1, 0.85 - gold * 0.2, 0.6 - gold * 0.25).multiplyScalar(day * (1 - wet));
    u.sunD.value.set(d.x, d.y, d.z);
    u.cover.value = 0.3 + wet * 0.7;
    scene.fog.color.copy(hor);
    scene.fog.near = 34 - wet * 14;
    scene.fog.far = 170 - wet * 80;
    rain.visible = wet === 1;
    renderer.toneMappingExposure = 1.08 - wet * 0.1;
    if (scene.userData.deck) scene.userData.deck.roughness = 0.9 - wet * 0.55; // rain slicks the felt
    fitShadow();
  }

  const goal = { pos: new THREE.Vector3(), at: new THREE.Vector3(), fov: 40 }, look = new THREE.Vector3();
  let glide = false;
  function applyFov(fov) {
    // Keep the cover's horizontal framing on narrower screens.
    const a = camera.aspect, t = Math.tan((fov * Math.PI) / 360) * Math.max(1, COVER_ASPECT / a);
    camera.fov = (Math.atan(t) * 360) / Math.PI;
    camera.updateProjectionMatrix();
  }
  /** 'cover' | 'wide' | 'bed:B2' …; smooth = true glides there instead of cutting. */
  function setView(name, smooth = false) {
    const b = name?.startsWith?.('bed:') && bedById[name.slice(4)];
    const v = b ? { az: 215, pitch: 36, dist: 5.8, at: [b.x + 0.15, (b.h ?? 0.42) + 0.25, b.z + 0.1], fov: 40 } : VIEWS[name] ?? VIEWS.cover;
    const a = (v.az * Math.PI) / 180, p = (v.pitch * Math.PI) / 180;
    goal.at.fromArray(v.at);
    goal.pos.set(goal.at.x + v.dist * Math.cos(p) * Math.sin(a), goal.at.y + v.dist * Math.sin(p), goal.at.z - v.dist * Math.cos(p) * Math.cos(a));
    goal.fov = v.fov;
    glide = smooth;
    if (!smooth) { camera.position.copy(goal.pos); look.copy(goal.at); camera.lookAt(look); applyFov(goal.fov); }
  }

  function resize() {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    applyFov(goal.fov);
  }

  const v3 = new THREE.Vector3();
  /** World point → CSS pixels on the canvas. */
  function project(p) {
    v3.copy(p).project(camera);
    return { x: ((v3.x + 1) / 2) * canvas.clientWidth, y: ((1 - v3.y) / 2) * canvas.clientHeight, visible: v3.z < 1 && Math.abs(v3.x) < 1.02 && Math.abs(v3.y) < 1.02 };
  }

  const clock = new THREE.Clock(), ink = INK ? createInkPass(renderer) : null;
  function render() {
    const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
    sky.material.uniforms.time.value = t;
    sky.position.copy(camera.position);
    if (rain.visible) rain.position.y = -((t * 13) % 12);
    if (glide) {
      const k = 1 - Math.exp(-dt * 6);
      camera.position.lerp(goal.pos, k); look.lerp(goal.at, k); camera.lookAt(look);
      glide = camera.position.distanceTo(goal.pos) > 0.01;
    }
    if (ink) ink.render(scene, camera);
    else renderer.render(scene, camera);
  }

  setView('cover');
  resize();
  setSun(40, 9.5, 'sun');
  return { renderer, scene, camera, setSun, setView, project, resize, render };
}
