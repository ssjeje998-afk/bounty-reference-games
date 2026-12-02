// One letter for one night.
/** 'A'..'E' from what the night cost against what was kept. */
export function nightGrade(s) {
  let k = 40;
  k += Math.min(20, s.gathered * 0.6);
  k += Math.min(12, s.built * 3 + s.crafted * 2);
  k += Math.min(14, (s.lightHours / 11) * 14);
  k += Math.min(14, s.struck * 4);
  k -= Math.min(34, s.damage * 0.42);
  k -= s.lost * 6;
  if (s.closest < 25) k -= 8;
  if (k >= 82) return 'A';
  if (k >= 68) return 'B';
  if (k >= 54) return 'C';
  if (k >= 40) return 'D';
  return 'E';
}
