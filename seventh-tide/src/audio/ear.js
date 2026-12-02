// Where a sound is heard: louder near, panned to its side of the picture.
let yaw = 0;

/** setEarYaw(camYaw): the camera's turn; it looks along (sin yaw, cos yaw). */
export function setEarYaw(v) {
  yaw = v;
}

/** ear(run, x, z, reach) -> { pan, k } */
export function ear(run, x, z, reach = 60) {
  const dx = x - run.player.x;
  const dz = z - run.player.z;
  const d = Math.hypot(dx, dz);
  const right = dz * Math.sin(yaw) - dx * Math.cos(yaw);
  return { pan: d > 0.5 ? (right / d) * Math.min(0.85, d / 10) : 0, k: Math.max(0, 1 - d / reach) ** 1.4 };
}
