export function triggerHitStop(world, durationSec = 0.06) {
  if (!world) return;
  const clamped = Math.max(0.02, Math.min(0.14, durationSec));
  world.hitStopTimer = Math.max(world.hitStopTimer || 0, clamped);
}

export function triggerCameraShake(world, intensity = 0.35) {
  if (!world) return;
  const clamped = Math.max(0.05, Math.min(1.4, intensity));
  world.cameraShake = Math.min(1.4, Math.max(world.cameraShake || 0, clamped));
}

export function stepHitFeel(world, dt) {
  if (!world || dt <= 0) return { frozen: false, shakeX: 0, shakeY: 0, shakeZ: 0 };
  let frozen = false;
  if ((world.hitStopTimer || 0) > 0) {
    world.hitStopTimer = Math.max(0, world.hitStopTimer - dt);
    frozen = world.hitStopTimer > 0;
  }
  if ((world.cameraShake || 0) > 0) {
    world.cameraShake = Math.max(0, world.cameraShake - dt * 2.8);
  }
  const t = (world.clock?.totalElapsed ?? 0) + (world.player?.swingTimer ?? 0);
  const offset = getShakeOffset(world.cameraShake || 0, t);
  return { frozen, ...offset };
}

export function getShakeOffset(intensity, timePhase = 0) {
  if (!intensity || intensity <= 0.002) {
    return { shakeX: 0, shakeY: 0, shakeZ: 0 };
  }
  const amp = intensity * 0.42;
  const shakeX = Math.sin(timePhase * 57.3) * amp;
  const shakeY = Math.cos(timePhase * 71.1) * amp * 0.55;
  const shakeZ = Math.sin(timePhase * 43.7 + 1.1) * amp;
  return {
    shakeX: Number(shakeX.toFixed(4)),
    shakeY: Number(shakeY.toFixed(4)),
    shakeZ: Number(shakeZ.toFixed(4)),
  };
}

export function applyCritImpactFeel(world, isBoss = false) {
  triggerHitStop(world, isBoss ? 0.095 : 0.065);
  triggerCameraShake(world, isBoss ? 0.65 : 0.42);
}

export function applyLightImpactFeel(world) {
  triggerHitStop(world, 0.04);
  triggerCameraShake(world, 0.18);
}

export function resetHitFeel(world) {
  if (!world) return;
  world.hitStopTimer = 0;
  world.cameraShake = 0;
}

export function isHitStopActive(world) {
  return Boolean(world && (world.hitStopTimer || 0) > 0);
}
