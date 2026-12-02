// The halo round a flame: a flat amber disc with a paler heart, always facing the eye.
import * as THREE from 'three';

const FRAG = [
  'varying vec2 vUv; uniform vec3 uInk; uniform float uK;',
  'void main(){ float d = length(vUv - 0.5) * 2.0;',
  '  float a = 0.95 * (1.0 - smoothstep(0.13, 0.15, d)) + 0.24 * (1.0 - smoothstep(0.22, 0.36, d)) + 0.09 * (1.0 - smoothstep(0.40, 0.72, d));',
  '  a += 0.16 * pow(max(0.0, 1.0 - d), 2.0);',
  '  gl_FragColor = vec4(mix(uInk, vec3(1.0, 0.96, 0.80), step(d, 0.14)), a * uK); }',
].join('\n');
const VERT = [
  'varying vec2 vUv; uniform float uSize;',
  'void main(){ vUv = uv; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += (uv - 0.5) * uSize;',
  '  gl_Position = projectionMatrix * c; }',
].join('\n');
const QUAD = new THREE.PlaneGeometry(1, 1);

/** glow(ink, size) -> THREE.Mesh; set mesh.material.uniforms.uK.value for brightness. */
export function glow(ink = '#ffa63d', size = 2.4) {
  const m = new THREE.ShaderMaterial({
    uniforms: { uInk: { value: new THREE.Color(ink) }, uK: { value: 1 }, uSize: { value: size } },
    vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const mesh = new THREE.Mesh(QUAD, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = 5;
  return mesh;
}
