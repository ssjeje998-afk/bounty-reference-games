// The sky dome mesh and its uniforms.
import * as THREE from 'three';
import { DOME_FRAG, DOME_VERT } from './domeShader.js';

/** createDome() -> { mesh, set({ plate, sunDir, moonDir, night, full, cover, time, flash }) } */
export function createDome() {
  const uniforms = {
    uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uLow: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uMoonDir: { value: new THREE.Vector3(0, 1, 0) },
    uSunInk: { value: new THREE.Color('#ff5a34') }, uMoonInk: { value: new THREE.Color('#fff0bf') },
    uNight: { value: 0 }, uFull: { value: 1 }, uTime: { value: 0 }, uCover: { value: 0 }, uFlash: { value: 0 }, uFront: { value: 0 }, uFrontAz: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({ uniforms, vertexShader: DOME_VERT, fragmentShader: DOME_FRAG, side: THREE.BackSide, depthWrite: false, fog: false });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(50, 40, 24), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  const noon = new THREE.Color('#fff2c4');
  const dusk = new THREE.Color('#ff5a34');
  function set({ plate, sunDir, moonDir, night, full, cover, time, flash, front }) {
    uniforms.uFront.value = front ? front.k : 0;
    uniforms.uFrontAz.value = front ? front.az : 0;
    uniforms.uTop.value.copy(plate.top);
    uniforms.uMid.value.copy(plate.mid);
    uniforms.uLow.value.copy(plate.low);
    uniforms.uSunDir.value.copy(sunDir);
    uniforms.uMoonDir.value.copy(moonDir);
    uniforms.uSunInk.value.copy(dusk).lerp(noon, Math.max(0, Math.min(1, sunDir.y * 2.2)));
    uniforms.uNight.value = night;
    uniforms.uFull.value = full;
    uniforms.uCover.value = cover;
    uniforms.uTime.value = time;
    uniforms.uFlash.value = flash;
  }
  return { mesh, set, uniforms };
}
