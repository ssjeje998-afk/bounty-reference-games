import * as THREE from '../../vendor/three.module.min.js';
import { createTextureAtlas } from './textureAtlas.js';
import { createCameraRig, updateCameraRig } from './cameraRig.js';
import { createLightingRig, updateLightingRig } from './lightingRig.js';
import { createSkyRenderer, updateSkyRenderer } from './skyRenderer.js';
import { createTerrainMesh } from './terrainMesh.js';
import { createOasisMesh, updateOasisMesh } from './oasisMesh.js';
import { createHeroRig, updateHeroRig } from './heroRig.js';
import { createCreatureMeshes, syncCreatureMeshes } from './creatureMeshes.js';
import { createStructureMeshes, syncStructureMeshes, updateBuildPreviewGhost } from './structureMeshes.js';
import { createNodeMeshes, syncNodeMeshes } from './nodeMeshes.js';
import { createParticleSystem, updateParticleSystem } from './particleSystem.js';
import { createGroundTelegraphs, updateGroundTelegraphs } from './groundTelegraphs.js';
import { stepHitFeel } from '../combat/hitFeel.js';

export function createSceneBundle(canvas, seed = 42) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    preserveDrawingBuffer: true,
    powerPreference: 'default',
  });
  const width = canvas?.clientWidth || 1024;
  const height = canvas?.clientHeight || 640;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#1b2546', 0.011);

  const atlas = createTextureAtlas(seed);
  const cameraRig = createCameraRig(width / Math.max(1, height));
  const lightingRig = createLightingRig(scene);
  const sky = createSkyRenderer();
  const terrain = createTerrainMesh(atlas, seed);
  const oasis = createOasisMesh(atlas);
  const hero = createHeroRig(atlas);
  const creatures = createCreatureMeshes();
  const structures = createStructureMeshes(atlas);
  const nodes = createNodeMeshes(atlas);
  const particles = createParticleSystem(seed, 240);
  const telegraphs = createGroundTelegraphs();

  scene.add(
    sky.group,
    terrain,
    oasis.group,
    hero.root,
    creatures.group,
    structures.group,
    nodes.group,
    particles.points,
    telegraphs.group,
  );

  return {
    renderer,
    scene,
    atlas,
    cameraRig,
    lightingRig,
    sky,
    terrain,
    oasis,
    hero,
    creatures,
    structures,
    nodes,
    particles,
    telegraphs,
    width,
    height,
  };
}

export function resizeSceneBundle(bundle, width, height) {
  if (!bundle?.renderer || !bundle?.cameraRig) return;
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  bundle.width = w;
  bundle.height = h;
  bundle.renderer.setSize(w, h, false);
  bundle.cameraRig.camera.aspect = w / h;
  bundle.cameraRig.camera.updateProjectionMatrix();
}

export function syncSceneToWorld(bundle, world, dt = 0.016, time = 0, previewOverride = null) {
  if (!bundle || !world) return;
  const weather = world.weather || world.weatherDirector?.current;
  if (weather?.fogColor) bundle.scene.fog.color.set(weather.fogColor);
  if (typeof weather?.fogDensity === 'number') bundle.scene.fog.density = weather.fogDensity;

  const shake = stepHitFeel(world, dt);
  updateCameraRig(bundle.cameraRig, world, dt, shake);
  updateLightingRig(bundle.lightingRig, world, time);
  updateSkyRenderer(bundle.sky, world, time);
  updateOasisMesh(bundle.oasis, world.well, time, world.player?.tempC ?? 32);
  updateHeroRig(bundle.hero, world.player, time);
  syncCreatureMeshes(bundle.creatures, world.creatures, time);
  syncStructureMeshes(bundle.structures, world, time);
  updateBuildPreviewGhost(bundle.structures, world, previewOverride);
  syncNodeMeshes(bundle.nodes, world.nodes, time);
  updateParticleSystem(bundle.particles, world, dt, time);
  updateGroundTelegraphs(bundle.telegraphs, world, time);
}

export function renderSceneFrame(bundle) {
  if (!bundle?.renderer || !bundle?.scene || !bundle?.cameraRig) return;
  bundle.renderer.render(bundle.scene, bundle.cameraRig.camera);
}

export function disposeSceneBundle(bundle) {
  if (!bundle?.renderer) return;
  bundle.renderer.dispose();
}
