// The side cards: title and purse (top left), the PLANT NOW advisor (left), and on the right Café Ondine's
// orders, the bed inspector (water vs the liked band, sun vs shade, nitrogen, days to ripe) and the rain butts.
import { icon, thumb, esc, fmt } from './icons.js';

const pct = (v) => `${Math.round(Math.max(0, Math.min(1, v ?? 0)) * 100)}%`;
const DAY_FROM = 6, DAY_SPAN = 14; // the sun timeline runs 06:00 to 20:00

export function renderTitleBlock(title = {}, coins = 0, ribbons = 0, energy = null) {
  return `<div class="brand">
    <div class="brand-top">${icon('pot')}<div><b>${esc(title.name || 'Chimneypot')}</b><span>${esc(title.place || 'Roof of No. 9 Weaver Row')}</span></div></div>
    <div class="purse">
      <span class="coins">${icon('coin')}<b>${fmt(coins)}</b><small>c</small></span>
      <span>${icon('fair')}<b>${ribbons}</b></span>
      ${energy ? `<span>${icon('bolt')}<b>${energy.now}</b><small>/${energy.max}</small></span>` : ''}
    </div>
  </div>`;
}

export function renderAdvisor(adv) {
  const row = (r, late) => `<li class="adv${late ? ' late' : ''}">${thumb(r.thumb, 'seeds')}<div><b>${esc(r.name)}</b><span>${esc(r.why)}</span></div></li>`;
  return `<section class="card advisor">
    <h3 class="hd">${icon('sprout')}Plant now</h3>
    <ul>${(adv.now || []).slice(0, 3).map((r) => row(r)).join('')}</ul>
    ${adv.late?.length ? `<h4 class="hd hd-late">Too late</h4><ul>${row(adv.late[0], true)}</ul>` : ''}
  </section>`;
}

/** Growth diary: one plant photographed on three days, so growth reads between screenshots. */
export function renderDiary(d) {
  const frames = (d.entries || []).slice(0, 3).map((e) => `<div class="frame">${thumb(e.thumb, 'sprout', 'diary-th')}<b>${esc(e.day)}</b><span>${esc(e.label)}</span></div>`);
  return `<section class="card diary">
    <h3 class="hd">${icon('sprout')}Growth diary</h3>${d.title ? `<p class="diary-title">${esc(d.title)}</p>` : ''}
    <div class="diary-row">${frames.join('<i class="diary-arrow">▸</i>')}</div>
  </section>`;
}

export function renderOrders(orders = [], compact = false) {
  const one = (o) => {
    const due = o.state === 'ready' ? 'Ready' : o.state === 'late' ? 'Late' : o.dueIn === 0 ? 'Due today' : `Due ${esc(o.due)}`;
    const items = (compact ? [] : (o.items || []).slice(0, 2)).map((it) => `<li>${thumb(it.thumb, 'crate')}<b>${esc(it.name)}</b>
      <span class="bar"><i style="width:${pct(it.have / it.want)}"></i></span><em>${it.have}/${it.want}</em></li>`).join('');
    return `<div class="order s-${o.state || 'open'}">
      <div class="order-top"><b>${esc(o.note)}</b><div class="order-terms"><span class="pay">${icon('coin')}+${fmt(o.reward)}c</span><span class="due">${due}</span></div></div>
      <ul>${items}</ul>
    </div>`;
  };
  // The first order in full; the rest as one line, so the card never grows past the beds.
  const more = orders.length > 1 ? `<p class="order-more">+ ${orders.length - 1} more order${orders.length > 2 ? 's' : ''}: <b>${esc(orders[1].note)}</b></p>` : '';
  return `<section class="card orders">
    <h3 class="hd">${icon('order')}${esc(orders[0]?.from || 'Café Ondine')}<span class="hd-r">Orders</span></h3>
    ${orders.length ? one(orders[0]) + more : '<p class="empty">No orders downstairs today</p>'}
  </section>`;
}

export function renderInspector(ins, hourNow = null, tank = null) {
  const empty = !ins.crop;
  const [wLo, wHi] = ins.waterBand || [0.4, 0.7];
  const wState = empty ? ['Bare soil', 'ok'] : ins.water < wLo ? ['Dry', 'bad'] : ins.water > wHi ? ['Soggy', 'bad'] : ['Good', 'ok'];
  const [sLo, sHi] = ins.sunWant || [0, 0];
  const sState = empty ? ['Free to sow', 'ok'] : [`wants ${sLo}–${sHi} h`, ins.sunHours < sLo ? 'bad' : 'ok'];
  const shade = (ins.shade || []).map(([a, b]) => `<i style="left:${pct((a - DAY_FROM) / DAY_SPAN)};width:${pct((b - a) / DAY_SPAN)}"></i>`).join('');
  const now = hourNow != null ? `<u style="left:${pct((hourNow - DAY_FROM) / DAY_SPAN)}"></u>` : '';
  const stage = ins.stage ?? 0;
  const pips = [0, 1, 2, 3, 4].map((i) => `<i class="${i <= stage ? 'on' : ''}"></i>`).join('');
  const ripe = empty ? `<b>${icon('seeds')}</b><span>Sow here</span>` : ins.ripeIn > 0 ? `<b>${ins.ripeIn}<small>d</small></b><span>to ripe</span>` : `<b>${icon('sun')}</b><span>Ripe now</span>`;
  return `<section class="card inspector${empty ? ' empty' : ''}">
    <h3 class="hd">${icon('trowel')}Bed ${esc(ins.bed)} · cell ${ins.cell}<span class="hd-r">Inspector</span></h3>
    <div class="ins-top">
      ${thumb(ins.thumb, 'sprout', 'ins-th')}
      <div class="ins-name"><b>${esc(ins.name)}</b><span class="stagename">${esc(ins.stageName)}</span><div class="stagepips">${pips}<span class="lbl">${Math.max(0, stage + 1)}/5</span></div></div>
      <div class="ripe${empty || ins.ripeIn > 0 ? '' : ' now'}">${ripe}</div>
    </div>
    <div class="meter"><div class="m-row"><span class="lbl">${icon('drop')}Soil water <b>${pct(ins.water)}</b></span><span class="st st-${wState[1]}">${empty ? wState[0] : `${wState[1] === 'bad' ? wState[0] + ' · ' : 'likes '}${Math.round(wLo * 100)}–${Math.round(wHi * 100)}%`}</span></div>
      <div class="m-bar water">${empty ? '' : `<s style="left:${pct(wLo)};width:${pct(wHi - wLo)}"></s>`}<i style="width:${pct(ins.water)}"></i></div></div>
    <div class="meter"><div class="m-row"><span class="lbl">${icon('sun')}Sun <b>${ins.sunHours} h</b></span><span class="st st-${sState[1]}">${sState[0]}</span></div>
      <div class="m-bar sunline">${shade}${now}</div>
      <div class="m-ticks">${[6, 9, 12, 15, 18].map((h) => `<span style="left:${pct((h - DAY_FROM) / DAY_SPAN)}">${String(h).padStart(2, '0')}</span>`).join('')}</div></div>
    <div class="meter m-inline"><span class="lbl">${icon('sprout')}Nitrogen <b>${pct(ins.nitrogen)}</b></span><div class="m-bar nitro"><i style="width:${pct(ins.nitrogen)}"></i></div></div>
    ${ins.note ? `<p class="ins-note">${esc(ins.note)}</p>` : ''}
    ${tank ? `<div class="ins-butts">${icon('butt')}<span class="lbl">Rain butts</span><b>${fmt(tank.litres)}<small>/${fmt(tank.max)} L</small></b><div class="m-bar tank"><i style="width:${pct(tank.litres / tank.max)}"></i></div></div>
      ${tank.forecast ? `<p class="m-foot">${icon('rain')}${esc(tank.forecast)}</p>` : ''}` : ''}
  </section>`;
}

export function renderRainButts(tank) {
  return `<section class="card butts">
    <div class="butts-top">${icon('butt')}<span class="lbl">Rain butts</span><b>${fmt(tank.litres)}<small>/${fmt(tank.max)} L</small></b></div>
    <div class="m-inline"><div class="m-bar tank"><i style="width:${pct(tank.litres / tank.max)}"></i></div>${tank.forecast ? `<span class="m-foot">${icon('rain')}${esc(tank.forecast)}</span>` : ''}</div>
  </section>`;
}
