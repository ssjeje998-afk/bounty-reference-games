// Full-screen parchment sheets: the title card, THE CROP BOOK almanac (24 crops × 5 stages) and the
// end-of-day ledger. Each returns markup for #screen; big titles first, because these read small.
import { icon, thumb, esc, fmt } from './icons.js';

const SEASON_TAGS = [['Sp', 'sp'], ['Su', 'su'], ['Au', 'au'], ['Wi', 'wi']];

export function renderTitle(title = {}) {
  return `<div class="sheet title-sheet"><div class="title-card">
    <div class="title-pot">${icon('pot')}</div>
    <h1>${esc(title.name || 'Chimneypot')}</h1>
    <p class="title-tag">A rooftop kitchen garden above Café Ondine</p>
    <p class="lbl">${esc(title.place || 'Roof of No. 9 Weaver Row')}</p>
    <ul class="pillars">
      <li>${icon('shade')}<span>Read the clock tower's shadow</span></li>
      <li>${icon('drop')}<span>Water carries overnight</span></li>
      <li>${icon('order')}<span>Grow for the café downstairs</span></li>
    </ul>
    <p class="start"><kbd>Enter</kbd>Start the summer</p>
  </div></div>`;
}

export function renderAlmanac(alm = {}) {
  const crops = alm.crops || [];
  const s = alm.stats || {};
  const card = (c) => `<li class="crop">
    <b class="crop-name">${esc(c.name)}</b>
    <div class="stages"><span class="seas">${SEASON_TAGS.map(([t, k], i) => `<i class="${(c.seasons || []).includes(i) ? k : ''}">${t}</i>`).join('')}</span>${(c.thumbs || []).map((src, i) => thumb(src, 'sprout', 'st st' + i)).join('')}</div>
    <div class="crop-meta"><span><b>${c.days}</b>d</span><span>${c.regrow ? `↻<b>${c.regrow}</b>` : 'once'}</span><span>${icon('sun')}<b>${c.sun?.[0]}–${c.sun?.[1]}</b></span><span class="price"><b>${c.price}</b>c</span></div>
    ${c.note ? `<p class="crop-note">${esc(c.note)}</p>` : ''}
  </li>`;
  return `<div class="sheet almanac">
    <header class="sheet-hd">
      <h1>The Crop Book <em>${s.crops || crops.length} crops × 5 stages</em></h1>
      <ul class="stats">${[['crops', s.crops || crops.length], ['stages', s.stages || crops.length * 5], ['days', s.days], ['orders', s.orders]]
        .filter(([, v]) => v != null).map(([k, v]) => `<li><b>${v}</b>${k}</li>`).join('')}</ul>
      <span class="close"><kbd>J</kbd>close</span>
    </header>
    <ol class="crop-grid">${crops.map(card).join('')}</ol>
  </div>`;
}

/** Soil water as a colour: dry sand → pale blue → deep water blue. */
function waterTint(w) {
  const stops = [[233, 214, 166], [150, 196, 232], [28, 92, 170]];
  const t = Math.max(0, Math.min(1, (w ?? 0) / 0.8)) * 2, i = Math.min(1, Math.floor(t)), f = t - i;
  return `rgb(${stops[i].map((v, k) => Math.round(v + (stops[i + 1][k] - v) * f)).join(',')})`;
}

/** The roof plan: six beds in two rows, every cell tinted by the water it keeps overnight. */
function soilPlan(map) {
  const beds = map.map((b) => {
    const sun = b.cells.reduce((a, c) => a + (c.sun || 0), 0) / (b.cells.length || 1);
    const cells = b.cells.map((c) => `<i style="background:${waterTint(c.water)}">${c.thumb ? `<img src="${c.thumb}" alt="">` : ''}</i>`).join('');
    return `<li><p><b>${esc(b.bed)}</b><span>${icon('sun')}${sun.toFixed(1)} h</span></p><div class="plot">${cells}</div></li>`;
  }).join('');
  return `<h3 class="hd soil-hd">${icon('drop')}Soil carried into tomorrow</h3><ol class="roof">${beds}</ol>
    <div class="soil-key"><span>Dry</span><i></i><span>Wet · soil water kept overnight</span></div>`;
}

export function renderLedger(led = {}) {
  const t = led.totals || {};
  const rows = (led.rows || []).map((r) => `<tr><th>${esc(r.label)}</th><td>${esc(r.value)}</td><td class="${String(r.delta ?? '').startsWith('-') ? 'neg' : 'pos'}">${esc(r.delta ?? '')}</td></tr>`).join('');
  const grew = (led.grew || []).map((g) => `<li>${thumb(g.thumb, 'sprout')}<b>${esc(g.name)}</b><span>${esc(g.from)} → <em>${esc(g.to)}</em></span></li>`).join('');
  const sales = (led.sales || []).map((x) => `<li><span>${esc(x.name)} <i>×${x.n}</i></span><b>${fmt(x.coins)}c</b></li>`).join('');
  const chart = led.chart || [];
  const top = Math.max(1, ...chart.map((c) => c.coins));
  const bars = chart.map((c, i) => `<li class="${i === chart.length - 1 ? 'today' : ''}"><i style="height:${Math.round((c.coins / top) * 100)}%"></i><span>${c.day}</span></li>`).join('');
  return `<div class="sheet ledger">
    <header class="sheet-hd">
      ${led.ribbon ? `<div class="rosette">${icon('fair')}<span>${esc(led.ribbon)}</span></div>` : ''}
      <div><h1>${esc(led.title || `Day ${led.day} closes`)}</h1><p class="lbl">${esc(led.sub || 'Summer ledger · what the roof did today')}</p></div>
      <ul class="stats"><li><b>${fmt(t.coins)}c</b>earned</li><li><b>${fmt(t.picked)}</b>picked</li><li><b>${fmt(t.litres)} L</b>in the butts</li></ul>
    </header>
    <div class="ledger-body">
      <section class="card"><h3 class="hd">${icon('clock')}The day in numbers</h3><table>${rows}</table>${led.soilMap?.length ? soilPlan(led.soilMap) : ''}</section>
      <section class="card"><h3 class="hd">${icon('sprout')}What grew overnight</h3><ul class="grew">${grew || '<li class="empty">Nothing moved up a stage tonight</li>'}</ul></section>
      <section class="card"><h3 class="hd">${icon('coin')}Sales &amp; coins</h3><ul class="sales">${sales}</ul>
        <p class="lbl chart-lbl">Coins by day</p><ol class="chart">${bars}</ol></section>
    </div>
    <p class="start"><kbd>Enter</kbd>Wake to day ${(led.day || 0) + 1}</p>
  </div>`;
}
