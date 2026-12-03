// Turns the garden's state into the plain `view` object the HUD draws: the calendar, the tools and the
// can in hand, the seed pouch and harvest crate, café orders, the bed inspector, the plant-now advisor,
// and labels pinned to beds in the 3D scene.
import { CROPS, cropById, STAGES, SEASONS, SEASON_DAYS } from '../sim/cropBook.js';
import { CAN_MAX, TANK_MAX, stage, today } from '../sim/garden.js';
import { adviseSowing } from '../sim/advisor.js';
import { growthFactor } from '../sim/overnightSoil.js';
import { priceToday } from '../sim/market.js';
import { fmtHour } from '../sim/sunPath.js';
import { FIRST_FROST, dateLabel } from '../sim/calendar.js';
import { cropThumb } from '../plants/thumbs.js';

const TOOLS = [
  { id: 'can', key: '1', name: 'Watering can' },
  { id: 'seeds', key: '2', name: 'Seed pouch' },
  { id: 'hands', key: '3', name: 'Hands & basket' },
  { id: 'trowel', key: '4', name: 'Trowel & compost' },
];

const thumb = (id, st = 4) => cropThumb(id, st, 96);
// "ripe Summer 27, a market Saturday · 9.5 h sun in B3" → "for Sat market"
const shortWhy = (why) => (why.includes('market') ? 'for Sat market' : why.includes('Fair') ? 'for the Lantern Fair' : why.includes(' for ') ? `for ${why.split(' for ')[1].split(' · ')[0]}` : why.split(' · ')[0]);

export function calendarView(g) {
  const season = Math.floor(g.doy / SEASON_DAYS);
  const first = season * SEASON_DAYS;
  return g.year.slice(first, first + SEASON_DAYS).map((d) => {
    const marks = [...d.marks];
    if (g.orders.some((o) => o.state === 'open' && o.dueDoy === d.doy)) marks.push('order');
    const label = marks.includes('fair') ? 'Lantern Fair' : marks.includes('frost') ? 'First frost' : marks.includes('heat') ? 'Heatwave' : marks.includes('market') ? 'Market' : '';
    return { day: d.day, weekday: d.weekday[0], weather: d.weather, today: d.doy === g.doy, past: d.doy < g.doy, marks, label };
  });
}

export function inspectorView(g, key) {
  const c = key && g.cells[key];
  if (!c) return null;
  const base = { bed: c.bed, cell: c.i, water: c.water, sunHours: c.sun, shade: c.shade, nitrogen: c.nitrogen };
  if (!c.crop) return { ...base, crop: null, name: 'Empty cell', stage: -1, stageName: 'Ready to sow', note: `${c.sun} h of sun here today` };
  const crop = cropById[c.crop], st = stage(c);
  const { why } = growthFactor(g, c);
  return {
    ...base, crop: crop.id, name: crop.name, stage: st, stageName: crop.stageNames[st], thumb: cropThumb(crop.id, Math.max(st, 2), 96),
    ripeIn: st === 4 ? 0 : Math.max(1, Math.ceil(crop.days - c.grown)), waterBand: crop.water, sunWant: crop.sun,
    note: c.dead ? 'Killed by frost: clear it for compost' : why ? `Held back: ${why}` : crop.note,
  };
}

/** The inspected cell's growth diary: its last three logged days, each with the plant as it looked. */
export function diaryView(g, key) {
  const c = key && g.cells[key];
  if (!c?.crop || !c.log || c.log.length < 3) return null;
  const crop = cropById[c.crop];
  return {
    title: `${c.bed} · ${crop.name}, one plant`,
    // First, ripest and latest: the frames that show the most change.
    entries: [c.log[0], c.log.slice(1, -1).reduce((a, b) => (b.stage > a.stage ? b : a)), c.log[c.log.length - 1]].map((e) => ({ day: `${SEASONS[Math.floor(e.doy / SEASON_DAYS)].slice(0, 2)} ${(e.doy % SEASON_DAYS) + 1}`, label: e.note ?? crop.stageNames[e.stage], thumb: cropThumb(crop.id, e.stage, 96) })),
  };
}

/** Labels pinned to cells; `project` maps a cell key to CSS pixels. */
export function tagsView(g, project, picks) {
  const out = [];
  for (const [key, override] of picks) {
    const c = g.cells[key];
    const p = project(key);
    if (!p || !p.visible) continue;
    const crop = c.crop ? cropById[c.crop] : null;
    const st = stage(c);
    let chip = 'INFO', tone = 'info', sub = '';
    if (!crop) { chip = 'EMPTY'; tone = 'sown'; sub = `${c.sun} h sun · sow here`; }
    else if (c.dead) { chip = 'FROSTED'; tone = 'frost'; }
    else if (st === 4) { chip = 'RIPE'; tone = 'ripe'; sub = `${crop.yield} to pick · ${priceToday(g, crop.id)}c each`; }
    else if (c.water < crop.water[0]) { chip = 'THIRSTY'; tone = 'thirsty'; sub = `water ${Math.round(c.water * 100)}% · wants ${Math.round(crop.water[0] * 100)}%+`; }
    else if (c.sun < crop.sun[0]) { chip = 'SHADE'; tone = 'shade'; sub = `${c.sun} h sun · wants ${crop.sun[0]}+`; }
    else if (st === 0) { chip = 'SOWN'; tone = 'sown'; sub = `ripe in ${Math.ceil(crop.days - c.grown)} days`; }
    else { chip = crop.stageNames[st].toUpperCase(); tone = 'info'; sub = `ripe in ${Math.ceil(crop.days - c.grown)} d`; }
    out.push({ x: p.x, y: p.y, title: crop ? crop.name : `Bed ${c.bed}`, chip, tone, sub, ...override });
  }
  return out;
}

export function buildView(g, opts = {}) {
  const day = today(g);
  const season = Math.floor(g.doy / SEASON_DAYS);
  const advice = adviseSowing(g);
  const seeds = Object.entries(g.pouch).filter(([, n]) => n > 0).map(([id, n]) => {
    const crop = cropById[id];
    const late = advice.late.some((l) => l.id === id);
    return { id, name: crop.name, count: n, days: crop.days, sun: crop.sun[0], thumb: thumb(id), selected: id === g.seedSel, fit: late ? 'late' : crop.sun[1] <= 5 ? 'shade' : 'good' };
  });
  const harvest = Object.entries(g.crate).filter(([, n]) => n > 0).map(([id, n]) => ({ id, name: cropById[id].name, count: n, value: n * priceToday(g, id), thumb: thumb(id) }));
  const tool = TOOLS.find((t) => t.id === g.tool);
  const sel = cropById[g.seedSel];
  const inHand = g.tool === 'can' ? { id: 'can', name: 'Watering can', detail: `${g.can} of ${CAN_MAX} pours`, pips: { now: g.can, max: CAN_MAX } }
    : g.tool === 'seeds' ? { id: 'seeds', name: `${sel.name} seed`, detail: `${g.pouch[g.seedSel] ?? 0} left · ripe in ${sel.days} d` }
      : g.tool === 'hands' ? { id: 'hands', name: 'Hands & basket', detail: 'pick what is ripe' }
        : { id: 'trowel', name: 'Trowel & compost', detail: `${g.compost} scoops · +30% nitrogen` };
  return {
    mode: opts.mode ?? 'play',
    title: { name: 'Chimneypot', place: 'Roof of No. 9 Weaver Row' },
    clock: {
      season: SEASONS[season], seasonIdx: season, day: day.day, seasonLen: SEASON_DAYS, year: 1, weekday: day.weekday, time: fmtHour(g.hour), weather: day.weather, temp: day.temp,
      doy: g.doy, yearLen: SEASON_DAYS * 4, nextSeason: SEASONS[(season + 1) % 4], nextIn: SEASON_DAYS - day.day + 1, frost: dateLabel(FIRST_FROST),
    },
    planHint: advice.now[0] ? { now: `${advice.now[0].name} ${shortWhy(advice.now[0].why)}`, late: advice.late[0] ? advice.late[0].name : '' } : null,
    calendar: calendarView(g),
    coins: g.coins, ribbons: g.ribbons,
    energy: { now: Math.round(g.energy.now), max: g.energy.max },
    tools: TOOLS.map((t) => ({ ...t, active: t.id === g.tool, detail: t.id === 'can' ? `${g.can}/${CAN_MAX}` : t.id === 'seeds' ? `${Object.values(g.pouch).reduce((a, b) => a + b, 0)}` : t.id === 'trowel' ? `${g.compost}` : '' })),
    inHand: { ...inHand, key: tool.key },
    seeds, harvest, harvestValue: harvest.reduce((a, h) => a + h.value, 0),
    tank: { litres: Math.round(g.tank), max: TANK_MAX, forecast: forecastLine(g) },
    orders: g.orders.filter((o) => o.state === 'open').sort((a, b) => a.dueDoy - b.dueDoy).slice(0, 2).map((o) => ({
      from: o.from, note: o.note, due: g.year[o.dueDoy]?.weekday ?? '', dueIn: o.dueDoy - g.doy, reward: o.reward, state: o.state === 'late' ? 'late' : o.items.every((it) => (g.crate[it.id] ?? 0) >= it.want) ? 'ready' : 'open',
      items: o.items.map((it) => ({ ...it, have: g.crate[it.id] ?? 0, thumb: thumb(it.id) })),
    })),
    inspector: inspectorView(g, opts.inspect),
    diary: diaryView(g, opts.inspect),
    advisor: { now: advice.now.map((a) => ({ ...a, thumb: thumb(a.id) })), late: advice.late },
    banner: opts.banner ?? null,
    tags: opts.tags ?? [],
    toasts: opts.toasts ?? [],
    scale: [[CROPS.length, 'crops'], [CROPS.length * STAGES.length, 'drawn stages'], [SEASON_DAYS * 4, 'days'], [8, 'customers'], [48, 'sun-mapped cells'], [4, 'seasons']],
    keys: [{ k: 'WASD', label: 'walk' }, { k: 'Click', label: 'tend a cell' }, { k: '1–4', label: 'tools' }, { k: 'Q/E', label: 'seed' }, { k: 'R', label: 'refill' }, { k: 'F', label: 'sell / deliver' }, { k: 'Enter', label: 'sleep' }, { k: 'J', label: 'crop book' }],
  };
}

function forecastLine(g) {
  for (let d = g.doy + 1; d < Math.min(g.year.length, g.doy + 5); d++) {
    const day = g.year[d];
    if (day.rainMm) return `${day.weather === 'storm' ? 'Storm' : 'Rain'} ${day.weekday} · +${Math.min(TANK_MAX - Math.round(g.tank), day.rainMm * 6)} L`;
  }
  return 'Dry for four days: save the butts';
}

export function almanacView() {
  return {
    crops: CROPS.map((c) => ({ id: c.id, name: c.name, family: c.family, days: c.days, regrow: c.regrow, sun: c.sun, water: c.water, price: c.price, seasons: c.seasons, tender: c.tender, stageNames: c.stageNames, note: c.note, thumbs: STAGES.map((_, i) => cropThumb(c.id, i, 72)) })),
    stats: { crops: CROPS.length, stages: CROPS.length * STAGES.length, days: SEASON_DAYS * 4, orders: 8 },
  };
}
