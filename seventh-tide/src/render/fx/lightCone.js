// The Great Light's beam: two long flat blades of pale light turning over the flats.
import * as THREE from 'three';

const VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const FRAG = 'varying vec2 vUv; uniform float uK; void main(){ float a = (1.0 - vUv.y) * (1.0 - smoothstep(0.75, 1.0, abs(vUv.x - 0.5) * 2.0)); a = floor(a * 5.0) / 5.0; gl_FragColor = vec4(1.0, 0.86, 0.52, a * 0.20 * uK); }';

/** createBeam(scene) -> { update(x, y, z, time, k) } */
export function createBeam(scene) {
  const g = new THREE.Group();
  for (const s of [0, Math.PI]) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute([-0.4, 0, 0, 0.4, 0, 0, 13, 3, 90, -13, 3, 90], 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 } }, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    m.rotation.y = s;
    m.renderOrder = 5;
    m.frustumCulled = false;
    g.add(m);
  }
  scene.add(g);
  return {
    update(x, y, z, time, k) {
      g.visible = k > 0.02;
      g.position.set(x, y, z);
      g.rotation.y = time * 0.28;
      for (const m of g.children) m.material.uniforms.uK.value = k;
    },
  };
}
