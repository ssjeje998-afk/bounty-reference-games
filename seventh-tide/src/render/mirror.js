// The wet mirror: the scene drawn again from below the water plane into a small picture.
import * as THREE from 'three';

/** createMirror(width, height) -> { texture, render(renderer, scene, camera, planeY) } */
export function createMirror(w, h) {
  const target = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 0 });
  const cam = new THREE.PerspectiveCamera();
  cam.layers.set(0);
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const flip = new THREE.Matrix4();
  const oldClear = new THREE.Color();
  function render(renderer, scene, camera, planeY) {
    flip.set(1, 0, 0, 0, 0, -1, 0, 2 * planeY, 0, 0, 1, 0, 0, 0, 0, 1);
    cam.projectionMatrix.copy(camera.projectionMatrix);
    cam.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
    cam.matrixAutoUpdate = false;
    cam.matrixWorldAutoUpdate = false;
    cam.matrixWorld.copy(camera.matrixWorld).premultiply(flip);
    // a mirrored camera flips the picture's handedness; undo it on the camera's own y axis
    cam.matrixWorld.multiply(new THREE.Matrix4().makeScale(1, -1, 1));
    cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
    cam.near = camera.near;
    cam.far = camera.far;
    plane.constant = -planeY + 0.04;
    const clips = renderer.clippingPlanes;
    renderer.clippingPlanes = [plane];
    renderer.getClearColor(oldClear);
    const shadow = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = false;
    renderer.setRenderTarget(target);
    renderer.clear();
    renderer.render(scene, cam);
    renderer.setRenderTarget(null);
    renderer.shadowMap.autoUpdate = shadow;
    renderer.clippingPlanes = clips;
  }
  return { texture: target.texture, render, setSize: (a, b) => target.setSize(a, b) };
}
