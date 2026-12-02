// How the body is held in each pose: joint angles from the pose's name and its clock.
const swing = (t, speed) => Math.sin(t * speed);

/** poseJoints(pose, t, speed01) -> angles for hips, knees, shoulders, elbows, lean, drop, twist. */
export function poseJoints(pose, t, speed = 1) {
  const j = { hipL: 0, hipR: 0, kneeL: 0, kneeR: 0, shL: 0.12, shR: -0.35, shRz: 0, elL: -0.3, elR: -0.75, lean: 0.05, drop: 0, twist: 0, roll: 0, head: 0, push: 0, level: 0 };
  if (pose === 'walk' || pose === 'run') {
    const s = swing(t, pose === 'run' ? 11.5 : 8.4);
    j.hipL = s * 0.62; j.hipR = -s * 0.62;
    j.kneeL = Math.max(0, -s) * 0.9; j.kneeR = Math.max(0, s) * 0.9;
    j.shL = -s * 0.5; j.lean = 0.12 + (pose === 'run' ? 0.12 : 0); j.drop = Math.abs(s) * 0.035; j.twist = s * 0.06;
  } else if (pose === 'wade') {
    const s = swing(t, 5.2);
    j.hipL = s * 0.45; j.hipR = -s * 0.45; j.kneeL = Math.max(0, -s) * 0.5; j.kneeR = Math.max(0, s) * 0.5;
    j.shL = -0.9 + s * 0.15; j.elL = -0.9; j.shR = -0.9; j.elR = -0.5; j.lean = 0.16; j.level = 0.35;
  } else if (pose === 'swim') {
    const s = swing(t, 4.4);
    j.lean = 1.05; j.drop = 0.35; j.hipL = 0.5 + s * 0.4; j.hipR = 0.5 - s * 0.4; j.shL = -2.0 + s * 0.6; j.shR = -2.0 - s * 0.6; j.elL = -0.2; j.elR = -0.2; j.head = -0.7;
  } else if (pose === 'gather') {
    const s = swing(t, 10);
    j.lean = 0.42; j.drop = 0.30; j.hipL = -1.25; j.kneeL = 1.45; j.hipR = 0.25; j.kneeR = 1.25; j.shL = -1.05 + s * 0.25; j.shR = -1.15 - s * 0.25; j.elL = -0.25; j.elR = -0.2; j.head = 0.05;
  } else if (pose === 'thrust') {
    const k = t < 0.12 ? t / 0.12 : Math.max(0, 1 - (t - 0.12) / 0.26);
    j.hipL = -0.75 * k; j.kneeL = 0.5 * k; j.hipR = 0.55 * k; j.lean = 0.32 * k; j.drop = 0.1 * k; j.twist = 0.5 * k; j.shR = -0.9 - 0.75 * k; j.elR = -0.95 + 0.9 * k; j.shL = 0.5 * k; j.push = 0.35 * k; j.level = Math.min(1, k * 1.6);
  } else if (pose === 'throw') {
    const k = t < 0.28 ? t / 0.28 : Math.max(0, 1 - (t - 0.28) / 0.18);
    j.hipR = 0.45 * k; j.hipL = -0.5 * k; j.twist = -0.7 * k; j.shR = -2.5 * k; j.elR = -0.7; j.shL = -1.3 * k; j.lean = -0.16 * k; j.level = Math.min(1, k * 1.4);
  } else if (pose === 'dodge') {
    const k = Math.sin(Math.min(1, t / 0.4) * Math.PI);
    j.lean = 0.7 * k; j.drop = 0.45 * k; j.hipL = -1.2 * k; j.kneeL = 1.6 * k; j.hipR = 0.6 * k; j.kneeR = 1.1 * k; j.roll = 0.25 * k;
  } else if (pose === 'hurt') {
    const k = Math.max(0, 1 - t / 0.4);
    j.lean = -0.45 * k; j.shL = -0.8 * k; j.shR = 0.5 * k; j.hipL = -0.35 * k; j.head = -0.3 * k;
  } else if (pose === 'sleep' || pose === 'dead') {
    j.lean = 1.5; j.drop = 0.74; j.shL = 0.4; j.shR = 0.3; j.head = 0.2;
  } else {
    const b = swing(t, 1.7);
    j.drop = 0.012 + b * 0.012; j.shL = 0.1 + b * 0.04; j.head = b * 0.03;
  }
  return j;
}
