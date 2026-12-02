// One hour's light: sample the plate, wash it with the weather, and set sky, key light, haze and shared inks.
import * as THREE from 'three';
import { plateAt } from './palette/sample.js';
import { washPlate } from './palette/weatherInk.js';
import { moonDirection, sunDirection } from './sky/bodies.js';
import { printUniforms } from './print/material.js';

const COVER = { clear: 0.12, haze: 0.35, fog: 0.5, rain: 0.85, squall: 1, frost: 0.05, gale: 0.7, heat: 0.05 };

/** nightness of an hour of day, 0 by day to 1 by night. */
export function nightAt(hour) {
  const up = (a, b) => Math.max(0, Math.min(1, (hour - a) / (b - a)));
  return hour < 12 ? 1 - up(4.6, 6.4) : up(18.0, 20.4);
}

/** createDayLight({ dome, key, scene, shared, farShore }) -> { set({ hour, full, weather, k, focus, time, flash }), state } */
export function createDayLight({ dome, key, scene, shared, farShore }) {
  scene.fog = new THREE.FogExp2('#ffffff', 0.005);
  const plate = {};
  const sunDir = new THREE.Vector3();
  const moonDir = new THREE.Vector3();
  const state = { plate, night: 0, sunDir, moonDir };
  function set({ hour, full, weather, k, focus, time, flash, front }) {
    const night = nightAt(hour);
    plateAt(hour, plate);
    washPlate(plate, weather, k, night);
    sunDirection(hour, sunDir);
    moonDirection(hour, moonDir);
    const cover = 0.1 + (COVER[weather] - 0.1) * k;
    dome.set({ plate, sunDir, moonDir, night, full, cover, time, flash, front });
    const dir = sunDir.y > 0.02 ? sunDir : moonDir;
    key.set(dir, plate.key, plate.keyI * (1 + flash * 1.8), focus);
    key.sky.color.copy(plate.sky);
    key.sky.groundColor.copy(plate.ground);
    key.sky.intensity = plate.skyI * (1.25 + flash * 0.5);
    scene.fog.color.copy(plate.low).lerp(plate.mid, 0.25);
    scene.fog.density = plate.haze;
    shared.uSand.value.copy(plate.sand);
    shared.uDeep.value.copy(plate.deep);
    shared.uShallow.value.copy(plate.shallow);
    shared.uLow.value.copy(scene.fog.color);
    shared.uInk.value.copy(plate.ink);
    shared.uHaze.value = plate.haze;
    shared.uNight.value = night;
    printUniforms.uRim.value.copy(plate.low).multiplyScalar(night > 0.5 ? 0.30 : 0.12);
    farShore.set(plate);
    state.night = night;
    return state;
  }
  return { set, state };
}
