// Rain as a printer cuts it: long thin parallel lines, all one slant.
import * as THREE from 'three';

const VERT = [
  'attribute vec3 seed; varying float vK; varying float vDark; uniform float uTime, uSpan, uTop; uniform vec3 uEye; uniform vec2 uLean;',
  'void main(){',
  '  vec3 p = vec3(seed.x * uSpan, 0.0, seed.y * uSpan);',
  '  float fall = fract(seed.z + uTime * (0.75 + 0.25 * seed.x * seed.x));',
  '  float y = uTop * (1.0 - fall);',
  '  vec2 wrapped = mod(p.xz - uEye.xz + uLean * y * 0.0 + uSpan, uSpan * 2.0) - uSpan;',
  '  vec3 w = vec3(uEye.x + wrapped.x, uEye.y - 9.0 + y, uEye.z + wrapped.y);',
  '  float len = 2.0 + seed.z * 2.2;',
  '  vDark = step(0.5, fract(seed.z * 37.0));',
  '  w.y += position.y * len; w.xz += uLean * position.y * len;',
  '  vec4 v = viewMatrix * vec4(w, 1.0);',
  '  v.x += position.x * 0.015 * clamp(-v.z * 0.13, 0.7, 3.4);',
  '  vK = smoothstep(2.0, 6.0, -v.z) * (1.0 - smoothstep(22.0, 34.0, -v.z));',
  '  gl_Position = projectionMatrix * v; }',
].join('\n');
const FRAG = 'varying float vK; varying float vDark; uniform vec3 uInk, uDark; uniform float uK; void main(){ gl_FragColor = vec4(mix(uInk, uDark, vDark), mix(0.62, 0.50, vDark) * vK * uK); }';

/** createRain(count) -> { mesh, set({ time, eye, lean, k, ink, dark }) }: every other line is cut in dark ink. */
export function createRain(count = 3600) {
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  const seed = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    seed[i * 3] = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 1;
    seed[i * 3 + 1] = (Math.sin(i * 78.233) * 12543.123 % 1) * 1;
    seed[i * 3 + 2] = Math.abs(Math.sin(i * 39.425) * 9631.77 % 1);
  }
  g.setAttribute('seed', new THREE.InstancedBufferAttribute(seed, 3));
  g.instanceCount = count;
  const uniforms = { uTime: { value: 0 }, uSpan: { value: 34 }, uTop: { value: 24 }, uEye: { value: new THREE.Vector3() }, uLean: { value: new THREE.Vector2(0.12, 0) }, uInk: { value: new THREE.Color('#dfe8f2') }, uDark: { value: new THREE.Color('#22304e') }, uK: { value: 0 } };
  const mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.frustumCulled = false;
  mesh.layers.set(1);
  mesh.renderOrder = 6;
  function set({ time, eye, lean, k, ink, dark }) {
    uniforms.uTime.value = time * 1.2;
    uniforms.uEye.value.copy(eye);
    uniforms.uLean.value.copy(lean);
    uniforms.uK.value = k;
    if (ink) uniforms.uInk.value.copy(ink);
    if (dark) uniforms.uDark.value.copy(dark);
    mesh.visible = k > 0.01;
    g.instanceCount = Math.floor(count * Math.min(1, 0.25 + k * 0.75));
  }
  return { mesh, set };
}
