// The WebGL stage: one renderer with soft shadow maps, a three-quarter camera angled so the treeline and a band
// of sky show above the camp, a sun that casts the day's shadows and a cool moon that fills the night.
import * as THREE from '../../vendor/three.module.min.js';
import { cameraPlace } from '../camera/cameraPullsBackToShowTheDanger.js';

export function createStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(canvas.width, canvas.height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b0c1f);
  scene.fog = new THREE.Fog(0x0b0c1f, 30, 95);
  const camera = new THREE.PerspectiveCamera(LENS_DEGREES, canvas.width / canvas.height, 0.5, 420);

  const sun = new THREE.DirectionalLight(0xffffff, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -34;
  sun.shadow.camera.right = 34;
  sun.shadow.camera.top = 34;
  sun.shadow.camera.bottom = -34;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 160;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);
  const moon = new THREE.DirectionalLight(0x7f8cff, 0);
  // The moon's light is aimed from behind the camera, so what faces you at night is never pure black.
  moon.position.set(-28, 42, 40);
  scene.add(moon);
  // A second, colder moonbeam from over the northern treeline: it catches the tops and far edges of trees,
  // creatures and built pieces, so night shapes have a rim instead of sinking into the dark.
  const moonRim = new THREE.DirectionalLight(0x9fb4ff, 0);
  moonRim.position.set(30, 5, -60);
  scene.add(moonRim);
  const ambient = new THREE.HemisphereLight(0xffffff, 0x3a3340, 0.8);
  scene.add(ambient);
  return { renderer, scene, camera, sun, moon, moonRim, ambient, width: canvas.width, height: canvas.height, projected: new THREE.Vector3() };
}

export const LENS_DEGREES = 60;

/** Puts the camera where the game's camera says, with a little shake when something hits. */
export function aimStageCamera(stage, world, time) {
  const place = cameraPlace(world.camera);
  const shake = world.shake * 0.35;
  stage.camera.position.set(place.x + Math.sin(time * 61) * shake, place.y + Math.sin(time * 47) * shake, place.z);
  stage.camera.lookAt(place.lookX, place.lookY, place.lookZ);
  stage.camera.updateMatrixWorld();
}

/** Where a world point lands on the 2D HUD canvas, so labels can be pinned to things in the 3D scene. */
export function worldToScreen(stage, x, y, z) {
  const v = stage.projected.set(x, y, z).project(stage.camera);
  return { x: (v.x * 0.5 + 0.5) * stage.width, y: (-v.y * 0.5 + 0.5) * stage.height, behind: v.z > 1 };
}

/** Sun, moon, ambient light, sky and fog for this hour and this weather. */
export function lightTheStage(stage, clock, colours, weather, viewDistance) {
  const { sun, moon, ambient, scene } = stage;
  const focus = stage.camera.position;
  sun.color.setRGB(colours.sun[0], colours.sun[1], colours.sun[2]);
  sun.intensity = colours.sunPower;
  sun.castShadow = colours.sunPower > 0.05;
  sun.target.position.set(focus.x, 0, focus.z - 16);
  sun.position.set(focus.x + clock.sun.x * 70, clock.sun.y * 70, focus.z - 16 + clock.sun.z * 70);
  moon.intensity = colours.moonPower;
  stage.moonRim.intensity = colours.moonPower * 1.6;
  ambient.color.setRGB(colours.ambient[0], colours.ambient[1], colours.ambient[2]);
  ambient.groundColor.setRGB(colours.ambient[0] * 0.45, colours.ambient[1] * 0.4, colours.ambient[2] * 0.5);
  ambient.intensity = colours.ambientPower;
  // Far things fade into the horizon's own colour, so the treeline sits in mist instead of ending at a wall.
  scene.background.setRGB(colours.horizon[0], colours.horizon[1], colours.horizon[2]);
  scene.fog.color.copy(scene.background);
  scene.fog.near = viewDistance * (0.3 - weather.fog * 0.24);
  scene.fog.far = viewDistance;
}
