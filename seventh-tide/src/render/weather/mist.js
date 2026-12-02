// Ground mist: low flat banks of pale ink that thicken in fog and at dawn.
import * as THREE from 'three';
import { NOISE_GLSL } from '../glsl/noise.js';

const VERT = 'varying vec2 vUv; varying float vZ; void main(){ vUv = uv; vec4 v = modelViewMatrix * vec4(position, 1.0); vZ = -v.z; gl_Position = projectionMatrix * v; }';
const FRAG = [
  'varying vec2 vUv; varying float vZ; uniform vec3 uInk; uniform float uK, uTime, uSeed;',
  NOISE_GLSL,
  'void main(){ float n = fbm2(vec2(vUv.x * 9.0 + uSeed + uTime * 0.015, vUv.y * 2.0 + uSeed));',
  '  float shape = smoothstep(0.0, 0.25, vUv.y) * (1.0 - smoothstep(0.25 + n * 0.5, 0.55 + n * 0.45, vUv.y));',
  '  float a = floor(shape * 3.0 + 0.4) / 3.0;',
  '  gl_FragColor = vec4(uInk, a * 0.34 * uK * smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.88, 1.0, vUv.x)) * smoothstep(8.0, 26.0, vZ)); }',
].join('\n');

/** createMist() -> { group, set({ eye, ink, k, time, waterY }) } */
export function createMist() {
  const group = new THREE.Group();
  const banks = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.ShaderMaterial({ uniforms: { uInk: { value: new THREE.Color() }, uK: { value: 0 }, uTime: { value: 0 }, uSeed: { value: i * 3.7 } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(150, 9 + i * 2), m);
    mesh.layers.set(1);
    mesh.renderOrder = 4;
    banks.push(mesh);
    group.add(mesh);
  }
  const dir = new THREE.Vector3();
  function set({ camera, ink, k, time, waterY }) {
    camera.getWorldDirection(dir);
    const yaw = Math.atan2(dir.x, dir.z);
    banks.forEach((b, i) => {
      const d = 34 + i * 17;
      b.position.set(camera.position.x + Math.sin(yaw) * d, Math.max(waterY, -0.9) + b.geometry.parameters.height / 2 - 1.2, camera.position.z + Math.cos(yaw) * d);
      b.rotation.y = yaw + Math.PI;
      b.material.uniforms.uInk.value.copy(ink);
      b.material.uniforms.uK.value = k;
      b.material.uniforms.uTime.value = time;
    });
    group.visible = k > 0.02;
  }
  return { group, set };
}
