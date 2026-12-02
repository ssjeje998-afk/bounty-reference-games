// The whole drawn world: built once, then posed from the run every frame and pulled through the press.
import * as THREE from 'three';
import { createStage } from './stage.js';
import { createDayLight } from './dayLight.js';
import { createDome } from './sky/dome.js';
import { heightMap } from './ground/heightMap.js';
import { createFarBed, createFlats } from './ground/flats.js';
import { createSea } from './water/sea.js';
import { createKeyLight } from './lights/keyLight.js';
import { createLampPool } from './lights/lampPool.js';
import { createRain } from './weather/rain.js';
import { createMist } from './weather/mist.js';
import { createLightning } from './weather/lightning.js';
import { createFollow } from './camera/follow.js';
import { createSparks } from './fx/sparks.js';
import { createTells } from './fx/tells.js';
import { createSwipe } from './fx/swipe.js';
import { createBeam } from './fx/lightCone.js';
import { createBirds } from './fx/birds.js';
import { createStones } from './fx/stones.js';
import { createSmoke } from './fx/smoke.js';
import { createFloats } from './fx/floats.js';
import { createBoltMark } from './fx/boltMark.js';
import { createFires } from './fx/fires.js';
import { printUniforms } from './print/material.js';
import { createFarShore } from '../props/farShore.js';
import { buildPlaces } from '../props/places/index.js';
import { buildReeds } from '../props/scatter/reeds.js';
import { buildStones } from '../props/scatter/stones.js';
import { buildGrass } from '../props/scatter/grass.js';
import { showBeds } from '../props/scatter/beds.js';
import { createNodeView } from '../props/nodes/view.js';
import { createDropView } from '../props/nodes/dropView.js';
import { createTileView } from '../props/tiles/tileView.js';
import { createGhost } from '../props/tiles/ghost.js';
import { createAnsaView } from '../actors/ansa/view.js';
import { createCreatureView } from '../actors/creatureView.js';
import { createHarpoonView } from '../actors/harpoonView.js';
import { createPuntView } from '../actors/puntView.js';
import { giftOf } from '../gifts/table.js';
import { createHandsView } from '../actors/hands/view.js';
import { createHandShots } from './fx/handShots.js';
import { createFleetView } from './fleet/view.js';
import { groundAt } from '../world/terrain.js';

const PALE = new THREE.Color('#e8f0f4');

/** createWorldView(canvas, seed) -> { stage, follow, update(run, dt, frame), render(), project(x,y,z), pick(px,py) } */
export function createWorldView(canvas, seed = 1) {
  const stage = createStage(canvas);
  const { scene, camera } = stage;
  const shared = {
    uMirror: { value: stage.mirror.texture }, uRes: { value: new THREE.Vector2(1, 1) }, uTime: printUniforms.uTime, uWaterY: printUniforms.uWaterY,
    uWetness: { value: 0.5 }, uMirrorK: { value: 1 }, uSand: { value: new THREE.Color() }, uShallow: { value: new THREE.Color() },
    uDeep: { value: new THREE.Color() }, uLow: { value: new THREE.Color() }, uInk: { value: new THREE.Color() }, uHaze: { value: 0.005 }, uNight: { value: 0 }, uRainK: { value: 0 }, uSeaEdge: { value: 300 },
  };
  const heights = heightMap();
  const dome = createDome();
  const key = createKeyLight(scene);
  key.key.layers.enable(1);
  const farShore = createFarShore();
  const day = createDayLight({ dome, key, scene, shared, farShore });
  const flats = createFlats(shared);
  const sea = createSea(heights.texture, shared);
  const places = buildPlaces();
  const rain = createRain();
  const mist = createMist();
  const bolt = createLightning();
  const lamps = createLampPool(scene, 4);
  const follow = createFollow(camera);
  const sparks = createSparks(scene);
  const tells = createTells(scene);
  const swipe = createSwipe(scene);
  const beam = createBeam(scene);
  const birds = createBirds(scene);
  const stones = createStones(scene);
  const smoke = createSmoke(scene);
  const floats = createFloats(scene);
  const boltMark = createBoltMark(scene);
  const fires = createFires(scene);
  const nodes = createNodeView();
  const drops = createDropView();
  const tiles = createTileView();
  const ghost = createGhost();
  const beds = [buildReeds(seed), buildGrass(seed)];
  const ansa = createAnsaView();
  const beasts = createCreatureView(scene);
  const harpoons = createHarpoonView(scene);
  const punt = createPuntView(scene);
  const hands = createHandsView(scene);
  const handShots = createHandShots(scene);
  const fleet = createFleetView(scene);
  scene.add(dome.mesh, farShore.group, flats, createFarBed(shared), sea.mesh, places.group, ...beds, buildStones(seed), rain.mesh, mist.group, bolt.group, nodes.group, drops.group, tiles.group, ghost.group, ansa.root);
  ghost.show(null);
  const lean = new THREE.Vector2(0.1, 0);
  const rainInk = new THREE.Color();
  const rainDark = new THREE.Color();
  let planeY = -0.85;

  function update(run, dt, f) {
    const time = f.time;
    printUniforms.uTime.value = time;
    printUniforms.uWaterY.value = f.waterY;
    const w = run.weather;
    const wx = Math.sin(w.windYaw || 0) * (w.wind || 3) / 8, wz = Math.cos(w.windYaw || 0) * (w.wind || 3) / 8;
    printUniforms.uWind.value.set(wx, wz);
    shared.uRes.value.set(stage.size.w, stage.size.h);
    shared.uRainK.value = w.rain || 0;
    shared.uWetness.value = Math.max(f.wetness ?? 0.5, (w.rain || 0) * 1.9);
    shared.uSeaEdge.value = 252 + 44 * Math.max(0, Math.min(1, (-0.2 - f.waterY) / 1.4));
    sea.mesh.position.set(camera.position.x, f.waterY, camera.position.z);
    planeY = Math.max(f.waterY, -0.86);
    const flash = Math.max(bolt.update(dt), f.flash || 0);
    const p = run.player;
    const light = day.set({ hour: f.hour, full: f.full, weather: w.now, k: f.weatherK ?? 1, focus: p, time, flash, front: f.front });
    const env = { waterY: f.waterY, groundY: 0, night: light.night };
    tiles.waterY = f.waterY;
    tiles.update(run, time);
    ansa.update(run, dt, time);
    beasts.update(run, dt, time, env);
    nodes.update(run, time, f.hoverId);
    drops.update(run, time);
    harpoons.update(run, ansa.lampPoint);
    tells.update(run, (x, z) => Math.max(f.waterY, groundAt(x, z)));
    ghost.show(f.ghost || null);
    showBeds(beds, p.x, p.z);
    stones.update(run);
    smoke.update(run, time, f.waterY);
    floats.update(run, time, f.waterY);
    boltMark.update(run);
    punt.update(run, time, f.waterY);
    hands.update(run, time, f.waterY);
    handShots.update(run);
    fleet.update(run, time, f.waterY);
    fires.update(run, time, f.waterY);
    const list = tiles.lights.concat(beasts.lamps, floats.lamps, punt.lamps, hands.lamps, fires.lamps);
    if (p.lampLit && p.lampFuel > 0) list.push({ x: ansa.lampPoint.x, y: ansa.lampPoint.y, z: ansa.lampPoint.z, r: 7 + giftOf(run, 'widelamp'), k: 0.8, ink: run.gear && run.gear.lens ? '#8cc8ff' : '#ffb257' });
    const dim = 0.25 + 0.75 * light.night;
    lamps.assign(list.map((l) => ({ ...l, k: l.k * dim })), p, time);
    sea.setLamps(list.slice().sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)).slice(0, 6).map((l) => ({ x: l.x, z: l.z, r: l.r * 0.8, k: l.k * light.night })));
    const rings = punt.rings.concat(hands.rings, tiles.rings, beasts.rings);
    if (f.waterY > p.y + 0.05 && !p.onDeck) rings.unshift({ x: p.x, z: p.z, r: 0.42, k: 1 });
    sea.setRings(rings.slice(0, 16));
    follow.update(dt, { focus: p, threat: f.threat, deck: p.onDeck, lean: f.lean ?? 1 });
    lean.set(wx * 0.16, wz * 0.16);
    rain.set({ time, eye: camera.position, lean, k: w.rain || 0, ink: rainInk.copy(light.plate.low).lerp(PALE, 0.45), dark: rainDark.copy(light.plate.top).multiplyScalar(0.42) });
    mist.set({ camera, ink: light.plate.low, k: Math.min(1, (w.fog || 0) + (f.hour > 4.5 && f.hour < 8 ? 0.35 : 0.06)), time, waterY: f.waterY });
    if (tiles.great) {
      const on = run.light && run.light.lit;
      beam.update(tiles.great.parent.position.x, tiles.great.parent.position.y + tiles.great.userData.top, tiles.great.parent.position.z, time, on ? light.night * 0.9 : 0);
    }
    if (places.byId.pans.userData.wheel) places.byId.pans.userData.wheel.rotation.z = time * 0.35 * (w.wind || 3) / 4;
    birds.update(p, time, light.night);
    sparks.update(dt);
    swipe.update(dt);
    stage.ink.uniforms.uHurt.value = f.hurt || 0;
    stage.ink.uniforms.uCold.value = f.cold || 0;
  }

  const v3 = new THREE.Vector3();
  function project(x, y, z) {
    v3.set(x, y, z).project(camera);
    return { x: (v3.x * 0.5 + 0.5) * stage.size.w, y: (0.5 - v3.y * 0.5) * stage.size.h, on: v3.z < 1 && Math.abs(v3.x) < 1 && Math.abs(v3.y) < 1, front: v3.z < 1 };
  }
  const ray = new THREE.Raycaster();
  const hit = new THREE.Vector3();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  /** The world point under a screen point, on the level the player stands at. */
  function pick(px, py, level) {
    ray.setFromCamera({ x: (px / stage.size.w) * 2 - 1, y: 1 - (py / stage.size.h) * 2 }, camera);
    plane.constant = -level;
    return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, z: hit.z } : null;
  }
  const render = () => stage.pull(planeY, day.state.plate.ink);
  return { stage, scene, camera, follow, sparks, swipe, bolt, beasts, tiles, day, update, render, project, pick };
}
