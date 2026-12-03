// Chimneypot: boots the rooftop, the garden and the HUD, then runs the day — walking, tending, the sun
// and the tower's shadow moving with the clock, and sleep closing the day with its ledger.
// Import order is load order: the garden's rules first, then the beds, the gardener and the plants.
import { newGarden, waterCell, sowCell, pickCell, compostCell, refillCan, sellCrate, deliverOrder, stage } from './sim/garden.js';
import { runNight } from './sim/overnightSoil.js';
import { adviseSowing } from './sim/advisor.js';
import * as THREE from 'three';
import { BEDS, cellPos, bedById } from './sim/layout.js';
import { cropById } from './sim/cropBook.js';
import { buildBeds } from './scene/beds.js';
import { createGardener } from './scene/gardener.js';
import { createWaterStream } from './scene/waterStream.js';
import { buildCrop } from './plants/cropModels.js';
import { createHud } from './ui/hud.js';
import { createStage } from './scene/stage.js';
import { buildRooftop } from './scene/rooftop.js';
import { buildSkyline } from './scene/skyline.js';
import { createCritters } from './scene/critters.js';
import { buildView, tagsView, almanacView } from './view/buildView.js';
import { ledgerView } from './view/ledgerView.js';
import { createPlantSync } from './play/plantSync.js';
import { cellUnderPointer } from './play/pickCell.js';
import { createWalker } from './play/walk.js';
import { SHOT, stagedGarden, laterGarden } from './shots/scenes.js';

const canvas = document.getElementById('world');
const stage3d = createStage(canvas);
const { scene, camera } = stage3d;
buildRooftop(scene);
const skyline = buildSkyline(scene);
const beds = buildBeds(scene, BEDS);
const gardener = createGardener(scene);
const stream = createWaterStream(scene);
const critters = createCritters(scene);
const plants = createPlantSync(scene, beds);
const hud = createHud(document.getElementById('hud'));
const status = document.getElementById('status');

// A new game opens on the title, then on the roof at dawn on Summer 12, the beds already growing.
let g = SHOT ? newGarden(19) : Object.assign(stagedGarden(19), { hour: 6 });
let mode = SHOT ? 'play' : 'title', night = null, hover = null, inspect = null, banner = null, act = null;
const keys = new Set();
const toasts = [];
const walker = createWalker();

const anchor = (key) => {
  const c = g.cells[key];
  const p = beds.cellAnchor(c.bed, c.i).clone();
  const st = stage(c);
  p.y += st >= 3 ? 0.75 : 0.35;
  return stage3d.project(p);
};

function say(text) { status.textContent = text; }

function doTool(key) {
  const c = g.cells[key];
  let r;
  if (g.tool === 'can') r = waterCell(g, key);
  else if (g.tool === 'seeds') r = sowCell(g, key);
  else if (g.tool === 'hands') r = pickCell(g, key);
  else r = c.crop && c.dead ? pickCell(g, key) : compostCell(g, key);
  if (!r.ok) { toasts.push({ key, text: r.why, tone: 'coin', t: 0 }); say(r.why); return; }
  act = { pose: g.tool === 'can' ? 'water' : g.tool === 'hands' ? 'harvest' : 'plant', key, t: 0 };
  for (const t of g.toasts.splice(0)) toasts.push({ key: t.key, text: t.text, tone: t.tone, t: 0 });
  inspect = key;
  if (g.hour >= 20) sleep();
}

function sleep() {
  night = runNight(g);
  mode = 'ledger';
  say(`Day closes. ${night.grew.length} crops moved up a stage.`);
}

function wake() { mode = 'play'; night = null; }

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (mode === 'title' && (k === 'enter' || k === ' ')) { mode = 'play'; return; }
  if (mode === 'ledger' && (k === 'enter' || k === ' ' || k === 'escape')) { wake(); return; }
  if (mode === 'almanac' && (k === 'j' || k === 'escape')) { mode = 'play'; return; }
  if (mode !== 'play') return;
  keys.add(k);
  const tools = { 1: 'can', 2: 'seeds', 3: 'hands', 4: 'trowel' };
  if (tools[k]) g.tool = tools[k];
  if (k === 'q' || k === 'e') {
    const ids = Object.keys(g.pouch).filter((id) => g.pouch[id] > 0);
    const i = ids.indexOf(g.seedSel);
    g.seedSel = ids[(i + (k === 'e' ? 1 : ids.length - 1)) % ids.length] ?? g.seedSel;
    g.tool = 'seeds';
  }
  if (k === 'r') { const r = walker.nearTank() ? refillCan(g) : { ok: false, why: 'Walk to the rain butts to refill' }; say(r.ok ? 'Can refilled from the rain butts' : r.why); }
  if (k === 'f') {
    if (!walker.nearBench()) { say('Walk to the bench or the café hatch to sell'); return; }
    const order = g.orders.find((o) => o.state === 'open' && deliverOrder(g, o).ok);
    const sold = order ? null : sellCrate(g);
    say(order ? `Delivered to ${order.from}: +${order.reward}c` : sold.ok ? `Sold the crate: +${sold.coins}c` : 'The crate is empty');
  }
  if (k === ' ' && hover) walker.goTend(g.cells[hover].bed, g.cells[hover].i, () => doTool(hover));
  if (k === 'enter') sleep();
  if (k === 'j') mode = 'almanac';
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointermove', (e) => { hover = cellUnderPointer(camera, canvas, e.clientX, e.clientY)?.key ?? null; if (hover) inspect = hover; });
canvas.addEventListener('pointerdown', (e) => {
  if (mode === 'title') { mode = 'play'; return; }
  const hit = cellUnderPointer(camera, canvas, e.clientX, e.clientY);
  if (!hit || mode !== 'play') return;
  inspect = hit.key;
  walker.goTend(hit.bed, hit.cell, () => doTool(hit.key));
});
window.addEventListener('resize', () => stage3d.resize());
document.getElementById('screen').addEventListener('pointerdown', () => { if (mode === 'title') mode = 'play'; else if (mode === 'ledger') wake(); });
stage3d.setView('cover');

let shotPicks = null, shotToasts = null, shownWindow = null;
const WINDOW_TAG = new URLSearchParams(location.search).get('window') === '1';

/** A label on a bed's glass soil window: the water line that carries into tomorrow. */
function windowTags() {
  if (!shownWindow) return [];
  const bed = bedById[shownWindow];
  const cells = Object.values(g.cells).filter((c) => c.bed === bed.id);
  const avg = cells.reduce((a, c) => a + c.water, 0) / cells.length;
  const p = stage3d.project(new THREE.Vector3(bed.x + 0.7, 0.16, bed.z + 0.66));
  return p.visible ? [{ x: p.x, y: p.y, title: 'Soil window', chip: 'WATER LINE', tone: 'thirsty', sub: `${Math.round(avg * 100)}% · carries overnight` }] : [];
}

function pickTags() {
  if (shotPicks) return shotPicks;
  const picks = [];
  const seen = new Set();
  for (const key of [inspect, hover]) if (key && !seen.has(key)) { picks.push([key, {}]); seen.add(key); }
  for (const [key, c] of Object.entries(g.cells)) {
    if (picks.length >= 5) break;
    if (!c.crop || seen.has(key)) continue;
    const crop = cropById[c.crop];
    if (stage(c) === 4 || c.water < crop.water[0]) { picks.push([key, {}]); seen.add(key); }
  }
  return picks;
}

function updateGardener(dt) {
  gardener.moveTo(walker.x, walker.z);
  if (walker.face) gardener.faceTo(walker.face.x, walker.face.z);
  if (act) {
    act.t += dt;
    gardener.setPose(act.pose, act.t);
    if (act.pose === 'water') {
      gardener.setCanTilt(Math.min(1, act.t * 4));
      const p = beds.cellAnchor(g.cells[act.key].bed, g.cells[act.key].i);
      stream.set(gardener.canSpout(), p, act.t < 0.9);
    }
    if (act.t > 1.0) { act = null; gardener.setCanTilt(0); stopStream(); }
  } else gardener.setPose(walker.moving ? 'walk' : 'idle', performance.now() / 1000);
}

let lastT = performance.now();
function frame(now) {
  const dt = Math.max(0, Math.min(0.05, (now - lastT) / 1000));
  lastT = now;
  if (mode === 'play' && !SHOT) {
    g.hour = Math.min(20, g.hour + dt / 75);
    walker.step(dt, keys);
    updateGardener(dt);
    if (g.hour >= 20) sleep();
  }
  stream.update(dt);
  critters.update(dt, g.hour);
  stage3d.setSun(g.doy, g.hour, g.year[g.doy].weather);
  skyline.setClock?.(g.hour);
  plants.sync(g);
  for (const t of toasts) t.t += dt;
  while (toasts.length && toasts[0].t > 1.6) toasts.shift();
  draw();
  stage3d.render();
  requestAnimationFrame(frame);
}

function draw(extra = {}) {
  const view = buildView(g, {
    mode, inspect, banner: extra.banner ?? banner,
    tags: extra.tags ?? [...tagsView(g, anchor, pickTags()), ...windowTags()],
    toasts: extra.toasts ?? shotToasts?.() ?? toasts.map((t) => { const p = anchor(t.key); return p && { x: p.x, y: p.y - 18 - t.t * 30, text: t.text, tone: t.tone, life: t.t }; }).filter(Boolean),
  });
  if (LEAN && mode === 'play') {
    view.advisor = null;
    if (LEAN >= 2) view.orders = null;
    if (LEAN >= 4) { view.inspector = null; view.tank = null; view.clock = { ...view.clock, nextSeason: null }; }
  }
  if (LATER_LEAN && mode === 'play') { view.advisor = null; view.orders = null; view.clock = { ...view.clock, nextSeason: null }; }
  if (mode === 'almanac') view.almanac = cachedAlmanac ??= almanacView();
  if (mode === 'ledger' && night) view.ledger = ledgerView(g, night, extra.ledger);
  hud.render(view);
}
let cachedAlmanac = null;
// The cover keeps the beds the hero: no advisor column or orders card (they show in the later shot).
const LEAN = SHOT === 'cover' ? Number(new URLSearchParams(location.search).get('lean') ?? 4) : 0;
const LATER_LEAN = SHOT === 'later' && new URLSearchParams(location.search).get('lean') !== '0';

// ---- staged screenshots ----
function stageShot(name) {
  if (name === 'cover' || name === 'almanac') {
    g = stagedGarden(19);
    g.hour = 8.65;
    inspect = 'B2:1';
    poseWatering('B2', 1);
    banner = { title: "The tower's shadow lifts at 10:45", sub: 'A3 stands in it all morning: 7.75 h of sun for its chillies, 10 h for the tomatoes in B2' };
    shotPicks = [['B2:1', { chip: 'WATERING', tone: 'thirsty', sub: 'soil 32% → 58% · keeps overnight' }], ['A3:1', { chip: 'IN SHADE', tone: 'shade', sub: 'tower shadow till 10:30' }], ['B3:4', { sub: 'pink shoulders up · 9c each' }], ['B3:7', { sub: 'sown today · ripe Summer 16' }]];
    if (LEAN) shotPicks = shotPicks.slice(0, LEAN >= 3 ? 1 : 2);
    if (WINDOW_TAG) {
      shownWindow = 'B2';
      Object.assign(g.cells['B3:7'], { water: 0.12 }); // a sown radish gone dusty and cracked
      Object.assign(g.cells['B2:6'], { water: 0.93 }); // basil drowned: the blue sheen of over-watering
    }
    shotToasts = () => { const p = anchor('B2:1'); return p ? [{ x: p.x + 70, y: p.y - 78, text: '+26% water', tone: 'water', life: 0.4 }] : []; };
    if (name === 'almanac') mode = 'almanac';
  } else if (name === 'later' || name === 'ledger') {
    const r = laterGarden(19);
    g = r.g; night = r.last;
    g.tool = 'hands';
    const crate = { ...g.crate };
    pickCell(g, 'B2:1'); // a real pick of the tomato the cover watered: it drops back to flowering, again in 3 days
    g.crate = crate; g.toasts.length = 0;
    g.hour = 16.25;
    inspect = 'B2:1';
    banner = { title: 'Six nights on: Summer 18', sub: 'The tomato watered on day 12 went red on day 16 · the bathtub pumpkin ripens for Saturday market' };
    shotPicks = [['B2:2', {}], ['A2:1', {}], ['A3:2', {}], ['B3:1', {}], ['B3:4', { chip: 'SOWN', tone: 'sown', sub: 'succession: carrot after radish' }]];
    shotToasts = () => { const p = anchor('B2:1'); return p ? [{ x: p.x - 10, y: p.y + 40, text: '+4 Tomato', tone: 'grow', life: 0.4 }] : []; };
    posePicking('B2', 1);
    if (name === 'ledger') mode = 'ledger';
  }
  plants.sync(g);
  const near = new URLSearchParams(location.search).get('near');
  stage3d.setView(name === 'later' ? 'harvest' : near ? 'hero2' : LEAN ? 'hero' : 'cover');
}

function poseWatering(bedId, cell) {
  // Stand on the walkway north of the bed, facing south-east across the camera, so the can reads.
  const bed = bedById[bedId], p = cellPos(bed, cell);
  walker.x = p.x - 0.75; walker.z = bed.z - 0.65 - 0.35;
  gardener.moveTo(walker.x, walker.z);
  gardener.faceTo(p.x, p.z);
  gardener.setPose('water', 0.5);
  gardener.setCanTilt(1);
  stream.set(gardener.canSpout(), beds.cellAnchor(bedId, cell), true);
  for (let i = 0; i < 30; i++) stream.update(1 / 30);
}

function posePicking(bedId, cell) {
  const bed = bedById[bedId], p = cellPos(bed, cell);
  walker.x = p.x - 0.7; walker.z = bed.z - 0.65 - 0.35;
  gardener.moveTo(walker.x, walker.z);
  gardener.faceTo(p.x, p.z);
  gardener.setPose('harvest', 0.4);
  gardener.setCanTilt(0);
  stopStream();
}

function stopStream() { const s = gardener.canSpout(); stream.set(s, s, false); }

if (SHOT) {
  stageShot(SHOT);
  stage3d.setSun(g.doy, g.hour, g.year[g.doy].weather);
  skyline.setClock?.(g.hour);
  stage3d.render();
  window.__shotReady = false;
  document.fonts.ready.then(() => setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(() => { window.__shotReady = true; })), 600));
}
requestAnimationFrame(frame);
// Console helpers for play-testing: the garden's state, today's advice, and a crop model by name.
window.__garden = () => g;
window.__advice = () => adviseSowing(g);
window.__crop = (id, st) => buildCrop(id, st);
window.__cellAt = (x, y) => cellUnderPointer(camera, canvas, x, y)?.key ?? null;
