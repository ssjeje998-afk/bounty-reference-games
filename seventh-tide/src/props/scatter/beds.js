// Show only the beds near the eye: each bed carries its place and its reach.
/** showBeds(groups, x, z) */
export function showBeds(groups, x, z) {
  for (const g of groups) {
    for (const bed of g.children) {
      const u = bed.userData;
      if (u.reach) bed.visible = Math.hypot(u.x - x, u.z - z) < u.reach;
    }
  }
}
