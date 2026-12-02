// The stage: renderer, scene, camera and the two pictures (mirror and page) every frame is pulled through.
import * as THREE from 'three';
import { createInkPass } from './post/inkPass.js';
import { createMirror } from './mirror.js';

/** createStage(canvas) -> { renderer, scene, camera, pull(planeY, ink), resize(w, h), size } */
export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.info.autoReset = false;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1.6, 0.3, 900);
  camera.layers.enable(1);
  const ink = createInkPass(4, 4);
  const mirror = createMirror(4, 4);
  const size = { w: 4, h: 4 };
  function resize(w, h) {
    size.w = w;
    size.h = h;
    renderer.setPixelRatio(1);
    renderer.setSize(w, h, false);
    ink.setSize(w, h);
    mirror.setSize(Math.max(2, Math.round(w / 2)), Math.max(2, Math.round(h / 2)));
    camera.aspect = w / h;
    shift(slide);
  }
  let slide = 0;
  /** Slide the picture right by a share of its width, when a page covers the left of it. */
  function shift(k) {
    slide = k;
    if (k) camera.setViewOffset(size.w, size.h, -k * size.w, 0, size.w, size.h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }
  function pull(planeY, inkColour) {
    renderer.info.reset();
    camera.updateMatrixWorld();
    renderer.shadowMap.autoUpdate = true;
    mirror.render(renderer, scene, camera, planeY);
    renderer.setRenderTarget(ink.target);
    renderer.clear();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    ink.draw(renderer, camera, inkColour);
  }
  return { renderer, scene, camera, ink, mirror, size, resize, shift, pull };
}
