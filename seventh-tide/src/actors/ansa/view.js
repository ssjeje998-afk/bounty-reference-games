// Draw Ansa from the run: where she stands, how she is posed, what she holds, whether her lamp burns.
import { buildAnsa } from './build.js';
import { poseJoints } from './pose.js';
import { spearHeld } from '../../combat/spears.js';

const SPEAR = { wood: 'spear', iron: 'ironspear', antler: 'antlerspear' };

/** createAnsaView() -> { root, lampPoint, update(run, dt, time) } */
export function createAnsaView() {
  const { root, joints: J, garments } = buildAnsa();
  const soft = {};
  const lampPoint = { x: 0, y: 0, z: 0 };
  let capeLag = 0;
  function update(run, dt, time) {
    const p = run.player;
    root.position.set(p.x, p.y, p.z);
    let turn = p.yaw - root.rotation.y;
    while (turn > Math.PI) turn -= Math.PI * 2;
    while (turn < -Math.PI) turn += Math.PI * 2;
    root.rotation.y += turn * Math.min(1, dt * 14);
    const want = poseJoints(p.pose, p.poseT);
    const k = Math.min(1, dt * (p.pose === 'thrust' || p.pose === 'dodge' ? 48 : 14));
    for (const n of Object.keys(want)) soft[n] = soft[n] === undefined ? want[n] : soft[n] + (want[n] - soft[n]) * k;
    J.hips.position.y = -soft.drop;
    J.hips.position.z = soft.push;
    J.hips.rotation.z = soft.roll;
    J.legL.rotation.x = soft.hipL; J.legR.rotation.x = soft.hipR;
    J.legL.userData.knee.rotation.x = soft.kneeL; J.legR.userData.knee.rotation.x = soft.kneeR;
    J.spine.rotation.x = soft.lean; J.spine.rotation.y = soft.twist;
    J.armL.rotation.x = soft.shL; J.armR.rotation.x = soft.shR;
    J.armL.userData.elbow.rotation.x = soft.elL; J.armR.userData.elbow.rotation.x = soft.elR;
    J.armR.userData.grip.rotation.x = -(soft.shR + soft.elR + soft.lean) * soft.level;
    J.armL.rotation.z = 0.14; J.armR.rotation.z = -0.14;
    J.head.rotation.x = soft.head - soft.lean * 0.5;
    const speed = Math.hypot(p.vx || 0, p.vz || 0);
    capeLag += (Math.min(1, speed / 5) - capeLag) * Math.min(1, dt * 5);
    const flap = Math.sin(time * 6.3) * 0.05 + Math.sin(time * 2.1) * 0.05;
    J.cape.userData.back.rotation.x = 0.06 + capeLag * 0.55 + flap;
    J.cape.userData.left.rotation.z = -0.06 - capeLag * 0.2 + flap * 0.6;
    J.cape.userData.right.rotation.z = 0.06 + capeLag * 0.2 - flap * 0.6;
    J.cane.userData.hook.rotation.x = Math.sin(time * 2.4) * 0.12 - capeLag * 0.3;
    J.cane.userData.hook.rotation.z = Math.sin(time * 1.7) * 0.08;
    const lit = !!p.lampLit && p.lampFuel > 0;
    const lamp = J.cane.userData.lamp.userData;
    lamp.halo.visible = lit;
    const blue = run.gear && run.gear.lens;
    lamp.pane.material.color.set(lit ? (blue ? '#bfe6ff' : '#ffe0a0') : '#39405a');
    lamp.halo.material.uniforms.uInk.value.set(blue ? '#5fb4ff' : '#ff9a35');
    lamp.halo.material.uniforms.uK.value = 0.85 + Math.sin(time * 12) * 0.06;
    const held = p.tool === 'spear' ? SPEAR[spearHeld(run)] : p.tool;
    for (const [n, t] of Object.entries(J.tools)) t.visible = n === held && p.pose !== 'gather' && p.pose !== 'swim' && p.pose !== 'sleep';
    if (J.tools.brand.visible) J.tools.brand.userData.flame.userData.flicker(time);
    const worn = garments.show(run);
    const boards = run.wear ? worn.has('boards') : !!(run.gear && run.gear.boards);
    for (const l of [J.legL, J.legR]) l.userData.board.visible = boards;
    const s = Math.sin(root.rotation.y), c = Math.cos(root.rotation.y);
    lampPoint.x = p.x + s * 0.5 + c * 0.3;
    lampPoint.z = p.z + c * 0.5 - s * 0.3;
    lampPoint.y = p.y + 2.1 - soft.drop;
  }
  return { root, lampPoint, update };
}
