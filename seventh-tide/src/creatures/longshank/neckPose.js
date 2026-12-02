// Where the longshank's neck and bill point in each mode: absolute lean of every bone from upright (radians, + forward).
const REST = [1.35, -0.85, -0.62, 0.95, 0.2];
const POSES = {
  idle: REST,
  roam: REST,
  stalk: [1.45, -0.35, -0.1, 1.0, 0.4],
  circle: [1.15, -0.45, -0.1, 0.7, 0.25],
  tell: [0.9, -1.2, -1.0, 0.75, 0.62],
  strike: [2.05, 2.2, 2.4, 2.55, 1.1],
  recover: [1.8, 1.5, 1.5, 1.7, 0.9],
  flee: [1.25, 0.5, 0.7, 0.9, 0.05],
  stagger: [0.3, -0.9, -1.1, -0.4, -0.5],
  dead: [1.9, 2.2, 2.2, 2.0, 1.4],
};

/** [neck0, neck1, neck2, neck3, bill] target leans for a mode. */
export const neckPose = (mode) => POSES[mode] || REST;
