// The season's calendar across the top: season and day, the clock, then all 28 days with their weather,
// today lifted out, and market Saturdays, the Harvest Fair, first frost and order due days marked and named.
import { icon, esc } from './icons.js';

const LABEL_RANK = { fair: 0, frost: 1, order: 2, market: 3 };
const SEASON_NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'];

export function renderCalendar(clock = {}, days = []) {
  const n = days.length || clock.seasonLen || 28;
  const si = clock.seasonIdx ?? SEASON_NAMES.indexOf(clock.season);
  const cells = days.map((d) => {
    const cls = ['day', d.today && 'today', d.past && 'past', ...(d.marks || []).map((m) => 'm-' + m)].filter(Boolean).join(' ');
    return `<li class="${cls}"><i>${esc(d.weekday)}</i>${icon(d.weather || 'sun')}<b>${d.day}</b></li>`;
  }).join('');
  // The whole year at a glance: four seasons (this one lit), the day of the year, what comes next.
  const year = SEASON_NAMES.map((s, i) => `<li class="${i < si ? 'past' : i === si ? 'on' : ''}">${s}</li>`).join('');
  const doy = clock.doy != null ? clock.doy + 1 : si * n + clock.day;
  const next = clock.nextSeason ? `<p class="cal-next">Next ▸ <b>${esc(clock.nextSeason)} in ${clock.nextIn} d</b>${clock.frost ? ` · ${icon('frost')}<b class="frost">Frost ${esc(clock.frost)}</b>` : ''}</p>` : '';
  return `<div class="cal card">
    <div class="cal-head">
      <div class="cal-season"><b>${esc(clock.season)}</b><span>Day <em>${clock.day}</em> of ${clock.seasonLen || n}</span></div>
      <ol class="cal-year">${year}</ol>
      <div class="cal-now">${icon('clock')}<b>${esc(clock.time)}</b><span>· Year ${clock.year || 1} · day <b>${doy}</b> of ${clock.yearLen || n * 4}</span></div>
      ${next}
    </div>
    <div class="cal-days"><ol style="--n:${n}">${cells}</ol><div class="cal-lane">${dayLabels(days, n)}</div></div>
  </div>`;
}

/** Named tags in the lane under the coming special days; the most important win when two would touch. */
function dayLabels(days, n) {
  const want = days.map((d, i) => ({ d, i, mark: (d.marks || [])[0] || 'info' }))
    .filter(({ d }) => d.label && !d.past)
    .sort((a, b) => (LABEL_RANK[a.mark] ?? 9) - (LABEL_RANK[b.mark] ?? 9));
  const placed = [];
  const half = (s) => (0.4 * s.length + 1) / 1.6 / 2; // label half-width in day cells (~1.6rem each)
  // Tags near either end hang from their outer edge so they never run off the strip.
  const edge = (i, h) => (i + 0.5 - h < 0 ? ' hang-l' : i + 0.5 + h > n ? ' hang-r' : '');
  const centre = (i, h, e) => (e === ' hang-l' ? i + 0.06 + h : e === ' hang-r' ? i + 0.94 - h : i + 0.5);
  for (const w of want) {
    // Try the full name, then its last word ("First frost" → "Frost") before giving the day up.
    for (const text of [w.d.label, w.d.label.split(' ').pop()]) {
      const h = half(text), e = edge(w.i, h), c = centre(w.i, h, e);
      if (placed.every((p) => Math.abs(p.c - c) >= p.h + h + 0.15)) { placed.push({ ...w, h, c, e, text }); break; }
    }
  }
  return placed.map(({ i, mark, text, e }) => `<span class="hang t-${mark}${e}" style="left:${((i + 0.5) / n) * 100}%">${esc(text)}</span>`).join('');
}
