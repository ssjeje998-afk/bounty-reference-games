// The print pass: the scene goes into a picture with depth, then through the ink shader to the page.
import * as THREE from 'three';
import { INK_FRAG, INK_VERT } from './inkShader.js';

/** createInkPass(w, h) -> { target, draw(renderer, camera, ink), uniforms, setSize } */
export function createInkPass(w, h) {
  const target = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 });
  target.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
  const uniforms = {
    uColor: { value: target.texture }, uDepth: { value: target.depthTexture }, uRes: { value: new THREE.Vector2(w, h) },
    uInk: { value: new THREE.Color('#141a38') }, uNear: { value: 0.3 }, uFar: { value: 900 }, uLine: { value: 1.0 },
    uMargin: { value: 10 }, uHurt: { value: 0 }, uCold: { value: 0 },
  };
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, vertexShader: INK_VERT, fragmentShader: INK_FRAG, depthTest: false, depthWrite: false }));
  quad.frustumCulled = false;
  const flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const page = new THREE.Scene();
  page.add(quad);
  function draw(renderer, camera, ink) {
    uniforms.uNear.value = camera.near;
    uniforms.uFar.value = camera.far;
    uniforms.uInk.value.copy(ink);
    renderer.setRenderTarget(null);
    renderer.render(page, flatCam);
  }
  /** The same print onto whatever page is set as the target. */
  function drawTo(renderer, camera, ink) {
    uniforms.uNear.value = camera.near;
    uniforms.uFar.value = camera.far;
    uniforms.uInk.value.copy(ink);
    renderer.render(page, flatCam);
  }
  function setSize(a, b) {
    target.setSize(a, b);
    uniforms.uRes.value.set(a, b);
    uniforms.uLine.value = Math.max(1, b / 800);
  }
  return { target, draw, drawTo, uniforms, setSize };
}
