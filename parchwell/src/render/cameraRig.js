import * as THREE from '../../vendor/three.module.min.js';
import { BALANCE } from '../config/balance.js';

export function createCameraRig(aspect = 16 / 10) {
  const camera = new THREE.PerspectiveCamera(50, aspect, 0.3, 280);
  const target = new THREE.Vector3(0, 2.2, 1.4);
  const pitchRad = (BALANCE.cameraPitchDeg * Math.PI) / 180;
  const rig = {
    camera,
    target,
    pitchRad,
    radius: BALANCE.cameraRadius,
    yaw: 0.14,
    shotPose: null,
    raycaster: new THREE.Raycaster(),
    groundPlane: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),
    projectVec: new THREE.Vector3(),
  };
  rig.projectScreenToGround = (ndcX, ndcY) => projectScreenToGround(rig, ndcX, ndcY);
  applyCameraPosition(rig, { shakeX: 0, shakeY: 0, shakeZ: 0 });
  return rig;
}

function applyCameraPosition(rig, shake) {
  const horiz = Math.cos(rig.pitchRad) * rig.radius;
  const vert = Math.sin(rig.pitchRad) * rig.radius;
  const cx = rig.target.x + Math.sin(rig.yaw) * horiz + (shake?.shakeX || 0);
  const cy = rig.target.y + vert + (shake?.shakeY || 0);
  const cz = rig.target.z + Math.cos(rig.yaw) * horiz + (shake?.shakeZ || 0);
  rig.camera.position.set(cx, cy, cz);
  rig.camera.lookAt(rig.target.x, rig.target.y, rig.target.z);
}

export function setCameraShotPose(rig, pose = null) {
  if (!rig) return;
  rig.shotPose = pose;
  if (pose) {
    rig.target.set(pose.targetX ?? 0, pose.targetY ?? 2.2, pose.targetZ ?? 1.2);
    rig.radius = pose.radius ?? BALANCE.cameraRadius;
    rig.yaw = pose.yaw ?? 0.14;
    rig.pitchRad = ((pose.pitchDeg ?? BALANCE.cameraPitchDeg) * Math.PI) / 180;
    applyCameraPosition(rig, null);
  } else {
    rig.radius = BALANCE.cameraRadius;
    rig.yaw = 0.14;
    rig.pitchRad = (BALANCE.cameraPitchDeg * Math.PI) / 180;
  }
}

export function updateCameraRig(rig, world, dt = 0.016, shakeOffset = null) {
  if (!rig) return;
  if (rig.shotPose) {
    applyCameraPosition(rig, shakeOffset);
    return;
  }
  const p = world?.player;
  const goalX = p ? p.x * 0.68 : 0;
  const goalY = p ? Math.max(2.0, p.y + 2.15) : 2.15;
  const goalZ = p ? p.z * 0.68 : 1.5;
  const alpha = Math.min(1, dt * 6.5);
  rig.target.x += (goalX - rig.target.x) * alpha;
  rig.target.y += (goalY - rig.target.y) * alpha;
  rig.target.z += (goalZ - rig.target.z) * alpha;
  applyCameraPosition(rig, shakeOffset);
}

export function projectWorldToScreen(rig, x, y, z, width = 1024, height = 640) {
  if (!rig?.camera) return { x: 0, y: 0, visible: false };
  rig.projectVec.set(x, y, z).project(rig.camera);
  const visible = rig.projectVec.z >= -1 && rig.projectVec.z <= 1;
  return {
    x: (rig.projectVec.x * 0.5 + 0.5) * width,
    y: (-rig.projectVec.y * 0.5 + 0.5) * height,
    visible,
  };
}

export function projectScreenToGround(rig, ndcX, ndcY) {
  if (!rig?.camera || !rig.raycaster) return null;
  rig.raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), rig.camera);
  const hit = new THREE.Vector3();
  const ok = rig.raycaster.ray.intersectPlane(rig.groundPlane, hit);
  return ok ? { x: hit.x, z: hit.z } : null;
}
