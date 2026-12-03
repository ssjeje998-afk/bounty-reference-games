// Where the sun is, and which cells it reaches. Shared by the renderer (light direction) and the sim
// (sun hours per cell), so the shadow you see is the shade the plant gets.
import { SHADERS } from './layout.js';

const DEG = Math.PI / 180;

/** Peak elevation over the year: high summer is high, late autumn low. dayOfYear is 0..111 (4 seasons of 28). */
export function peakElevation(dayOfYear) {
  // Spring rises 48→60, summer 60→56, autumn 52→34, winter 30→40.
  const t = (dayOfYear % 112) / 112;
  return 47 + 14 * Math.cos((t - 0.3) * 2 * Math.PI);
}

/** Unit vector from the ground toward the sun at `hour` (5.5..20.5). */
export function sunDir(dayOfYear, hour) {
  const az = (90 + ((hour - 6) * 180) / 14) * DEG; // east at 06:00, south at 13:00, west at 20:00
  const el = Math.max(-0.08, Math.sin((Math.PI * (hour - 6)) / 14)) * peakElevation(dayOfYear) * DEG;
  const c = Math.cos(el);
  return { x: Math.sin(az) * c, y: Math.sin(el), z: -Math.cos(az) * c, elevation: el / DEG };
}

function rayHitsBox(o, d, b) {
  let t0 = 0, t1 = 1e9;
  const lo = [b[0], b[1], b[2]], hi = [b[3], b[4], b[5]];
  const oo = [o.x, o.y, o.z], dd = [d.x, d.y, d.z];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dd[i]) < 1e-9) {
      if (oo[i] < lo[i] || oo[i] > hi[i]) return false;
      continue;
    }
    let a = (lo[i] - oo[i]) / dd[i], bb = (hi[i] - oo[i]) / dd[i];
    if (a > bb) [a, bb] = [bb, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, bb);
    if (t0 > t1) return false;
  }
  return true;
}

/** Is the point lit at this hour? */
export function isLit(p, dayOfYear, hour) {
  const d = sunDir(dayOfYear, hour);
  if (d.elevation < 4) return false;
  return !SHADERS.some((s) => rayHitsBox(p, d, s.box));
}

/** Hours of direct sun a point gets in a day, and the spans it is shaded (for the inspector). */
export function sunHours(p, dayOfYear) {
  let lit = 0;
  const shade = [];
  let open = null;
  for (let h = 6; h <= 20; h += 0.25) {
    if (sunDir(dayOfYear, h).elevation < 4) { if (open !== null) { shade.push([open, h]); open = null; } continue; }
    const on = isLit(p, dayOfYear, h);
    if (on) lit += 0.25;
    if (!on && open === null) open = h;
    if (on && open !== null) { shade.push([open, h]); open = null; }
  }
  if (open !== null) shade.push([open, 20]);
  return { hours: Math.round(lit * 4) / 4, shade };
}

export function fmtHour(h) {
  const hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm === 60 ? 0 : mm).padStart(2, '0')}`;
}
