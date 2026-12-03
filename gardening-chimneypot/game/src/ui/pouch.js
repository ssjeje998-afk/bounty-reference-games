// The slim bottom strip, few words and big pictures: what is in hand (the can and its fill pips), the seed
// pouch as a row of seed packets, and the harvest crate with what each pick is worth.
import { icon, thumb, esc, fmt } from './icons.js';

export function renderTools(tools = [], hand = null) {
  const pips = hand?.pips;
  const meter = pips ? `<div class="pips">${Array.from({ length: pips.max }, (_, i) => `<i class="${i < pips.now ? 'on' : ''}"></i>`).join('')}</div><b class="hand-num">${pips.now}<small>/${pips.max}</small></b>` : `<span class="hand-detail">${esc(hand?.detail || '')}</span>`;
  return `<section class="sec hand">
    <p class="sec-hd">In hand: <em>${esc(hand?.name || 'Bare hands')}</em></p>
    <div class="sec-row"><span class="hand-ic">${icon(hand?.id || 'hands')}</span>${meter}</div>
  </section>`;
}

/** At most `max` items, as a window that keeps the selected one in view. */
function windowAround(list, max) {
  if (list.length <= max) return list;
  const sel = Math.max(0, list.findIndex((s) => s.selected));
  const start = Math.min(Math.max(0, sel - 1), list.length - max);
  return list.slice(start, start + max);
}

export function renderSeedPouch(seeds = [], plan = null) {
  const packets = windowAround(seeds, 5).map((s) => `<li class="packet${s.selected ? ' sel' : ''}${s.fit === 'late' ? ' late' : ''}">
      ${thumb(s.thumb, 'seeds')}<div><b>${esc(s.name)}</b><i>×${s.count}</i></div></li>`).join('');
  // What the season rewards today: one line, sow-now in green, too-late in brick.
  const hint = plan ? `<span class="plan">${plan.now ? `<em class="ok">Plant now ▸</em> ${esc(plan.now)}` : ''}${plan.now && plan.late ? ' · ' : ''}${plan.late ? `<em class="bad">Too late ▸</em> ${esc(plan.late.split(':')[0])}` : ''}</span>`
    : `<span>${seeds.length > 5 ? `${seeds.length} kinds · ` : ''}Q/E</span>`;
  return `<section class="sec seeds">
    <p class="sec-hd">${icon('seeds')}Seed pouch${hint}</p>
    <ol class="sec-row">${packets || '<li class="empty">Pouch empty</li>'}</ol>
  </section>`;
}

export function renderHarvestCrate(harvest = [], value = 0) {
  const items = harvest.slice(0, 4).map((h) => `<li class="produce">${thumb(h.thumb, 'crate')}<div><b>×${h.count}</b><i>${fmt(h.value)}c</i></div></li>`).join('');
  return `<section class="sec crate">
    <p class="sec-hd">${icon('crate')}Harvest crate<span>${harvest.length > 4 ? `+${harvest.length - 4} more · ` : ''}<b>${fmt(value)}c</b></span></p>
    <ol class="sec-row">${items || '<li class="empty">Nothing picked yet</li>'}</ol>
  </section>`;
}
