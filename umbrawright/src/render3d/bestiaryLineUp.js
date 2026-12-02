// The bestiary's picture: the same sixteen modelled bodies the world uses, stood four to a row on firelit
// ground and shown from the front, each breathing, blinking, flapping or digging as it does in play. [N] opens
// it in a run. The page (screens/fieldNotesOfWhatStopsWhat.js) asks standOnScreen() where to write under each.
import * as THREE from '../../vendor/three.module.min.js';
import { ALL_KINDS } from '../creatures/creatureKinds.js';
import { buildBody, poseBody } from './creatureSilhouettes.js';
import { forestFloorTexture, softGlowTexture } from './woodGrainTexture.js';

const PITCH = 0.262;
const PIXELS_PER_METRE = 80;
/** The grid on the 1280 x 800 page: four columns on the left, leaving a column on the right for the codex. */
export const LINE_UP = { left: 12, columnWidth: 250, top: 60, rowHeight: 182, feetBelowRowTop: 100, perRow: 4 };
/** How big each stands, so the tall ones and the small ones all fit a cell. */
const SHOW = {
  stilt: 0.26, runner: 0.56, brunt: 0.4, pilfer: 0.7, lampeater: 0.46, grubble: 0.62, hushwing: 0.36, liewood: 0.72,
  stockstill: 0.42, soothound: 0.68, tindergrub: 0.74, greasemaw: 0.66, mireback: 0.36, duskflock: 0.34, dimwalker: 0.4, hoarbreath: 0.64,
};

/** Where each kind's feet are on the 1280 x 800 HUD canvas. */
export function standOnScreen(index) {
  return {
    x: LINE_UP.left + LINE_UP.columnWidth * ((index % LINE_UP.perRow) + 0.5),
    y: LINE_UP.top + LINE_UP.rowHeight * Math.floor(index / LINE_UP.perRow) + LINE_UP.feetBelowRowTop,
  };
}

/** The same place in metres on the lineup's ground (its camera is flat-on, so this is exact). */
export function standOf(index) {
  const at = standOnScreen(index);
  return { x: (at.x - 640) / PIXELS_PER_METRE, z: (at.y - 400 - 65) / (Math.sin(PITCH) * PIXELS_PER_METRE) };
}

export function buildLineUp() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x140e22);
  const camera = new THREE.OrthographicCamera(-8, 8, 5, -5, 0.1, 200);
  const target = new THREE.Vector3(0, 0.84, 0);
  camera.position.set(0, target.y + Math.sin(PITCH) * 60, Math.cos(PITCH) * 60);
  camera.lookAt(target);
  const floor = forestFloorTexture().clone();
  floor.needsUpdate = true;
  floor.repeat.set(14, 14);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x4a5a40, map: floor, roughness: 1 }));
  scene.add(ground, new THREE.HemisphereLight(0x9aa6ff, 0x3a3040, 1.25));
  const rim = new THREE.DirectionalLight(0xa9b8ff, 1.6);
  rim.position.set(-8, 10, -14);
  const key = new THREE.DirectionalLight(0xffb060, 2.6);
  key.position.set(6, 9, 16);
  scene.add(rim, key);
  const bodies = ALL_KINDS.map((kind, i) => {
    const at = standOf(i);
    const made = buildBody(kind);
    scene.add(made.root);
    // A pool of firelight under each, so they stand on lit ground the way you meet them.
    const pool = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: softGlowTexture(), color: 0xff8a30, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false }));
    pool.position.set(at.x, 0.03, at.z);
    scene.add(pool);
    // One lamp between each pair, so sixteen bodies are lit by eight lights.
    if (i % 2 === 0) {
      const lamp = new THREE.PointLight(0xff9a40, 10, 8, 1.2);
      lamp.position.set(at.x + LINE_UP.columnWidth / PIXELS_PER_METRE / 2, 1.8, at.z + 2.6);
      scene.add(lamp);
    }
    return { kind, made, at, creature: { kind, x: at.x, z: at.z, facing: 0.95, stride: 0, state: 'approach', stateFor: 0, flinch: 0, scorch: 0, stunned: 0, pack: i, posing: false, under: false, carrying: kind === 'pilfer' ? 'rawFish' : null, urgent: false, shuffled: 0 } };
  });
  return {
    draw(stage, time) {
      for (const body of bodies) {
        body.creature.stride = time * 0.5;
        poseBody(body.made, body.creature, time);
        body.made.root.scale.multiplyScalar(SHOW[body.kind]);
      }
      stage.renderer.render(scene, camera);
    },
  };
}
