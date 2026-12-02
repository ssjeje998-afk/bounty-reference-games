// The punt: afloat when there is water under her, aground when there is not, her bow lamp lit when Ansa is aboard by night.
import { buildPunt } from '../props/punt.js';
import { groundAt } from '../world/terrain.js';

/** createPuntView(scene) -> { update(run, time, waterY), lamps, rings } */
export function createPuntView(scene) {
  const boat = buildPunt();
  boat.visible = false;
  scene.add(boat);
  const v = { lamps: [], rings: [], update };
  let heel = 0;
  function update(run, time, waterY) {
    v.lamps.length = 0;
    v.rings.length = 0;
    const p = run.punt;
    boat.visible = !!p;
    if (!p) return;
    const bed = groundAt(p.x, p.z) + 0.12;
    const afloat = waterY > bed;
    const y = afloat ? waterY + Math.sin(time * 1.4) * 0.03 : bed;
    heel += ((afloat ? Math.sin(time * 1.1) * 0.03 : 0.1) - heel) * 0.06;
    boat.position.set(p.x, y, p.z);
    boat.rotation.set(afloat ? Math.sin(time * 1.6) * 0.02 : 0.02, p.yaw, heel, 'YXZ');
    const lamp = boat.userData.lamp;
    const lit = !!p.aboard && run.player.lampLit;
    if (lamp && lamp.userData.halo) {
      lamp.userData.halo.visible = lit;
      lamp.userData.pane.material.color.set(lit ? '#ffe0a0' : '#39405a');
    }
    if (lit) v.lamps.push({ x: p.x + Math.sin(p.yaw) * 1.6, y: y + 1.1, z: p.z + Math.cos(p.yaw) * 1.6, r: 6, k: 0.7 });
    if (afloat) v.rings.push({ x: p.x, z: p.z, r: 1.3, k: 1 });
  }
  return v;
}
