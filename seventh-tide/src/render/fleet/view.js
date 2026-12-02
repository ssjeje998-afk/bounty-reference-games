// The salt fleet in the world: built when a kept run reaches the seventh dawn, ridden on the water each frame, forgotten when the run is gone.
import * as THREE from 'three';
import { printMaterial } from '../print/material.js';
import { forget } from '../shapes/forget.js';
import { groundAt } from '../../world/terrain.js';
import { BOOM_Y, MAST_Z, hullGeometry, sailGeometry, wakeGeometry } from './boat.js';
import { BOATS, boatAt, fleetHours } from './course.js';

// Salt boats are big: eleven metres, a sail ten high. The shapes are cut at 7.6 m and drawn this much larger.
const SIZE = 1.45;
// Hours a boat lies to with its sail still set after bringing up (half a minute of the end page), then over how long it lowers it.
const LIES_TO = 2;
const LOWERS = 0.5;
const DRAUGHT = 0.65;
// The channel is sixty metres from the Light and more from any eye kept on it, where the dawn haze and mist would take
// the fleet away: so it is drawn after the mist banks (drawn 4), all but opaque, and takes the haze at a share of its strength.
const OVER_SEA = 5;
const OVER_MIST = 6;
const ALL_BUT = 0.999;
const HAZE = 0.45;
const FOG = [
  '#ifdef USE_FOG',
  '  #ifdef FOG_EXP2',
  '    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );',
  '  #else',
  '    float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );',
  '  #endif',
  '  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor * ' + HAZE.toFixed(2) + ' );',
  '#endif',
].join('\n');

/** The print's own ink, laid on the fleet: the same tones and keyline, less haze. */
function fleetInk() {
  const base = printMaterial({ side: THREE.DoubleSide, opacity: ALL_BUT });
  const ink = base.clone();
  ink.onBeforeCompile = (shader, renderer) => {
    base.onBeforeCompile(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace('#include <fog_fragment>', FOG);
  };
  ink.customProgramCacheKey = () => 'print-fleet';
  return ink;
}

function build() {
  const group = new THREE.Group();
  const ink = fleetInk();
  const flat = (geo, n) => {
    const m = new THREE.InstancedMesh(geo, ink, n);
    m.frustumCulled = false;
    m.castShadow = true;
    m.renderOrder = OVER_MIST;
    group.add(m);
    return m;
  };
  const hulls = flat(hullGeometry(), BOATS);
  const sails = flat(sailGeometry(false), BOATS - 1);
  const lead = flat(sailGeometry(true), 1);
  const foam = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const wakes = new THREE.InstancedMesh(wakeGeometry(), foam, BOATS);
  wakes.frustumCulled = false;
  wakes.renderOrder = OVER_SEA;
  group.add(wakes);
  // The tanned sails are not all one dye.
  const dye = new THREE.Color();
  for (let i = 0; i < BOATS - 1; i++) sails.setColorAt(i, dye.setRGB(1 - (i % 3) * 0.07, 1 - (i % 3) * 0.1, 1 - (i % 2) * 0.12));
  return { group, hulls, sails, lead, wakes, inks: [ink, foam] };
}

/** createFleetView(scene) -> { update(run, time, waterY) } */
export function createFleetView(scene) {
  let built = null;
  let seen = null;
  let overFor = 0;
  let last = null;
  const boat = new THREE.Object3D();
  boat.rotation.order = 'YXZ';
  const sail = new THREE.Matrix4();
  const turn = new THREE.Matrix4();
  const furl = new THREE.Matrix4();
  const wake = new THREE.Object3D();
  const m = new THREE.Matrix4();
  const place = {};

  function update(run, time, waterY) {
    const dt = last === null ? 0 : Math.max(0, Math.min(0.1, time - last));
    last = time;
    // A run stands still once it is over; the fleet does not, so it keeps its own clock from then.
    if (run !== seen) { seen = run; overFor = 0; }
    overFor = run.over ? overFor + dt : 0;
    const hours = fleetHours(run, overFor);
    if (hours === null) {
      if (built) {
        forget(scene, built.group);
        for (const ink of built.inks) ink.dispose();
        built = null;
      }
      return;
    }
    if (!built) { built = build(); scene.add(built.group); }
    const wind = run.weather ? run.weather.windYaw || 0 : 0;
    for (let i = 0; i < BOATS; i++) {
      boatAt(i, hours, place);
      const floor = groundAt(place.x, place.z) + DRAUGHT;
      const afloat = waterY > floor;
      const bob = afloat ? Math.sin(time * 1.4 + i * 1.7) * 0.06 : 0;
      const lee = Math.sin(wind - place.yaw) >= 0 ? 1 : -1;
      boat.position.set(place.x, Math.max(waterY, floor) + bob, place.z);
      boat.rotation.set(Math.sin(time * 1.1 + i) * 0.02, place.yaw, lee * place.way * 0.07 + Math.sin(time * 0.9 + i * 2.3) * 0.02);
      boat.scale.setScalar(SIZE);
      boat.updateMatrix();
      built.hulls.setMatrixAt(i, boat.matrix);
      const down = place.moored < LIES_TO ? 1 : Math.max(0.12, 1 - (place.moored - LIES_TO) / LOWERS);
      furl.makeTranslation(0, BOOM_Y, 0).multiply(m.makeScale(lee, down, 1)).multiply(turn.makeTranslation(0, -BOOM_Y, 0));
      sail.copy(boat.matrix).multiply(m.makeTranslation(0, 0, MAST_Z)).multiply(turn.makeRotationY(lee * (0.3 + 0.35 * place.way))).multiply(furl);
      if (i === 0) built.lead.setMatrixAt(0, sail);
      else built.sails.setMatrixAt(i - 1, sail);
      wake.position.set(place.x, waterY + 0.03, place.z);
      wake.rotation.set(0, place.yaw, 0);
      wake.scale.setScalar(afloat ? SIZE * Math.max(0.001, place.way) : 0.001);
      wake.updateMatrix();
      built.wakes.setMatrixAt(i, wake.matrix);
    }
    for (const mesh of [built.hulls, built.sails, built.lead, built.wakes]) mesh.instanceMatrix.needsUpdate = true;
  }
  return { update };
}
