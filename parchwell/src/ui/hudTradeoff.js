import { computeWaterBudget, getTradeoffHeadline } from '../signature/oasisTradeoff.js';

export function createTradeoffPanel(callbacks = {}) {
  const root = document.createElement('section');
  root.className = 'hud-tradeoff parchment-card';

  const headEl = document.createElement('div');
  headEl.className = 'tradeoff-head tabular';
  headEl.textContent = 'LAST 2 FLASKS · ONE USE ONLY';

  const actions = document.createElement('div');
  actions.className = 'tradeoff-actions';

  const drinkBtn = document.createElement('button');
  drinkBtn.type = 'button';
  drinkBtn.className = 'tradeoff-btn';
  drinkBtn.innerHTML =
    '<div class="tradeoff-main"><span>[Q] DRINK</span><span class="tabular">+35 H2O</span></div>' +
    '<div class="tradeoff-sub tabular">Pylons stay cold · Well -0.2 m</div>';
  drinkBtn.addEventListener('click', () => callbacks.onDrink && callbacks.onDrink());

  const ventBtn = document.createElement('button');
  ventBtn.type = 'button';
  ventBtn.className = 'tradeoff-btn steam';
  ventBtn.innerHTML =
    '<div class="tradeoff-main"><span>[E] BOIL PYLON</span><span class="tradeoff-cost tabular">-0.9 m WELL</span></div>' +
    '<div class="tradeoff-sub tabular">Staggers Sandmaw · Oasis shrinks!</div>';
  ventBtn.addEventListener('click', () => callbacks.onVent && callbacks.onVent());

  const convEl = document.createElement('div');
  convEl.className = 'tradeoff-conv tabular';
  convEl.textContent = '1 FLASK = +35 H2O · 1 WALL · -0.3 m';

  actions.append(drinkBtn, ventBtn);
  root.append(headEl, actions, convEl);

  const drinkSub = drinkBtn.querySelector('.tradeoff-sub');
  const costSpan = ventBtn.querySelector('.tradeoff-cost');
  return { root, headEl, drinkBtn, drinkSub, ventBtn, costSpan, convEl };
}

export function createIntelPanel() {
  const root = document.createElement('section');
  root.className = 'hud-intel parchment-card';
  const titleEl = document.createElement('div');
  titleEl.className = 'intel-head tabular';
  const bodyEl = document.createElement('div');
  bodyEl.className = 'intel-body tabular';
  root.append(titleEl, bodyEl);
  return { root, titleEl, bodyEl };
}

export function updateTradeoffPanel(panel, world) {
  if (!panel || !world) return;
  const budget = computeWaterBudget(world);
  panel.headEl.textContent = budget.flasksLeft <= 3
    ? (budget.flasksLeft === 0 ? 'EMPTY FLASKS · DRAW WELL' : `LAST ${budget.flasksLeft} FLASK${budget.flasksLeft === 1 ? '' : 'S'} · ONE USE ONLY`)
    : `${budget.flasksLeft} FLASKS · SHARE WELL`;
  if (panel.costSpan) panel.costSpan.textContent = `-${(budget.ventCostPct * 0.05).toFixed(1)} m WELL`;
  panel.drinkBtn.disabled = budget.flasksLeft <= 0;
  panel.ventBtn.disabled = !budget.canAffordVent;
  panel.drinkBtn.style.opacity = budget.flasksLeft > 0 ? '1' : '0.52';
  panel.ventBtn.style.opacity = budget.canAffordVent ? '1' : '0.52';
}

export function updateIntelPanel(panel, world) {
  if (!panel || !world) return;
  const fc = world.buildForecast;
  const hasForecast = Boolean(fc || world.player?.buildPreviewId === 'dew_catcher');
  panel.root.classList.toggle('hidden', !hasForecast);
  if (!hasForecast) return;

  const isDewPreview = world.player?.buildPreviewId === 'dew_catcher';
  const data = (!isDewPreview && fc) ? fc : {
    title: 'PLACE DEW CATCHER · NOW → AFTER',
    rows: [
      ['WELL GAIN', '+0.2 → +0.7 m/h'],
      ['SAFE GROUND', '44 → 132 m²'],
      ['KEEPS OUT', '9/16 → 14/16'],
      ['DAWN DEPTH', '1.7 → 2.9 m'],
    ],
  };
  panel.titleEl.textContent = data.title;
  panel.bodyEl.innerHTML = data.rows
    .map(([k, v]) => `<div class="forecast-row"><span>${k}:</span><strong>${v}</strong></div>`)
    .join('');
}

export function getTradeoffButtonLabels(world) {
  const budget = computeWaterBudget(world);
  return {
    headline: getTradeoffHeadline(budget),
    drink: '[Q] DRINK +35 H2O',
    vent: `[E] BOIL PYLON -${(budget.ventCostPct * 0.05).toFixed(1)} m WELL`,
  };
}
