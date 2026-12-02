import { BUILDABLES, RECIPES } from '../config/recipes.js';
import { CREATURES } from '../config/creatures.js';
import { WEATHERS } from '../config/weathers.js';
import { computeWaterBudget } from '../signature/oasisTradeoff.js';
import { filterRecipesByCategory, getRecipeSummary } from '../crafting/workbenchRecipes.js';

function getCreatureCounter(c) {
  if (c.id === 'glassjackal') return 'SCALD LANCE';
  if (c.role === 'boss') return 'VENT PYLON';
  if (c.role === 'stalker') return 'LANTERN';
  if (c.role === 'swarm') return 'SPIKE/WALL';
  if (c.role === 'hunter' || c.role === 'ambusher') return 'DODGE+LANCE';
  if (c.role === 'elite') return 'SCALD LANCE';
  return 'SPIKE/WALL';
}

function getCreatureShortName(c) {
  return c.name.replace('Sun-Glass ', 'Glass ').replace('Obsidian ', 'Obsid. ');
}

function makeCreatureBadgeSvg(c) {
  const fill = c.color || '#8f3a2c';
  const acc = c.accent || '#ffba49';
  if (c.role === 'boss') {
    return `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 13L4 6L8 2L12 6L14 13H10L8 9L6 13Z" fill="${fill}" stroke="#231811" stroke-width="1.3" stroke-linejoin="round"/><circle cx="8" cy="6.5" r="1.7" fill="${acc}"/></svg>`;
  }
  if (c.role === 'stalker') {
    return `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M8 2L13 6L11 14H5L3 6Z" fill="${fill}" stroke="#231811" stroke-width="1.3" stroke-linejoin="round"/><circle cx="6.3" cy="7.2" r="1.1" fill="${acc}"/><circle cx="9.7" cy="7.2" r="1.1" fill="${acc}"/></svg>`;
  }
  if (c.role === 'swarm') {
    return `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 6L8 4L14 6L11 13H5Z" fill="${fill}" stroke="#231811" stroke-width="1.3" stroke-linejoin="round"/><path d="M5 6L8 10L11 6" fill="${acc}" stroke="#231811" stroke-width="1"/></svg>`;
  }
  if (c.role === 'hunter' || c.role === 'ambusher') {
    return `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 11L6 4L11 5L14 9L11 13H4Z" fill="${fill}" stroke="#231811" stroke-width="1.3" stroke-linejoin="round"/><polygon points="7,3 9,6 5,6" fill="${acc}"/></svg>`;
  }
  return `<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><polygon points="8,2 14,7 12,14 4,14 2,7" fill="${fill}" stroke="#231811" stroke-width="1.3" stroke-linejoin="round"/><circle cx="8" cy="8.5" r="2" fill="${acc}"/></svg>`;
}

function createBestiaryGrid() {
  const grid = document.createElement('div');
  grid.className = 'bestiary-grid-16';
  grid.innerHTML = Object.values(CREATURES)
    .map(
      (c) => `<div class="bestiary-mini">${makeCreatureBadgeSvg(c)}<div class="bestiary-mini-text"><div class="bestiary-mini-name">${getCreatureShortName(c)}</div><div class="bestiary-mini-counter">${getCreatureCounter(c)}</div></div></div>`,
    )
    .join('');
  return grid;
}

export function createCraftAlmanacView(callbacks = {}) {
  const root = document.createElement('aside');
  root.className = 'almanac-dock parchment-card hidden';

  const head = document.createElement('div');
  head.className = 'almanac-head';
  const titleWrap = document.createElement('div');
  const title = document.createElement('div');
  title.className = 'almanac-title';
  title.textContent = 'ARTIFICER ALMANAC & 16-CREATURE BESTIARY';
  const counts = document.createElement('div');
  counts.className = 'almanac-counts tabular';
  counts.textContent = `${RECIPES.length} RECIPES · ${Object.keys(BUILDABLES).length} BUILDS · ${Object.keys(CREATURES).length} CREATURES · ${Object.keys(WEATHERS).length} WEATHERS`;
  titleWrap.append(title, counts);

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'tab-btn';
  closeBtn.textContent = '[B] CLOSE';
  closeBtn.addEventListener('click', () => callbacks.onClose && callbacks.onClose());
  head.append(titleWrap, closeBtn);

  const tabs = document.createElement('div');
  tabs.className = 'almanac-tabs';
  let activeCategory = 'all';
  const tabBtns = ['all', 'structure', 'provision', 'gear'].map((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `tab-btn ${cat === 'all' ? 'active' : ''}`;
    btn.textContent = cat.toUpperCase();
    btn.addEventListener('click', () => {
      activeCategory = cat;
      tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
      if (callbacks.onFilterChange) callbacks.onFilterChange(cat);
    });
    tabs.appendChild(btn);
    return btn;
  });

  const bestiaryGrid = createBestiaryGrid();

  const featureBox = document.createElement('div');
  featureBox.className = 'almanac-feature';
  const featureInfo = document.createElement('div');
  const craftBtn = document.createElement('button');
  craftBtn.type = 'button';
  craftBtn.className = 'tab-btn active';
  craftBtn.textContent = 'CRAFT';
  featureBox.append(featureInfo, craftBtn);

  const grid = document.createElement('div');
  grid.className = 'recipe-grid';

  const budgetBox = document.createElement('div');
  budgetBox.className = 'water-budget-box';
  const budgetLabel = document.createElement('div');
  budgetLabel.className = 'clock-phase tabular';
  const budgetBar = document.createElement('div');
  budgetBar.className = 'budget-bar tabular';
  budgetBox.append(budgetLabel, budgetBar);

  root.append(head, tabs, bestiaryGrid, featureBox, grid, budgetBox);
  return { root, featureInfo, craftBtn, grid, budgetLabel, budgetBar, getCategory: () => activeCategory, callbacks };
}

export function updateCraftAlmanacView(view, world) {
  if (!view || !world) return;
  const open = Boolean(world.almanacOpen && world.mode === 'playing');
  view.root.classList.toggle('hidden', !open);
  if (!open) return;

  const selectedId = world.selectedRecipeId || 'build_steam_pylon';
  const list = filterRecipesByCategory(view.getCategory()).slice(0, 6);
  const selectedRecipe = RECIPES.find((r) => r.id === selectedId) || list[0] || RECIPES[0];
  const featSum = getRecipeSummary(selectedRecipe, world.inventory);

  view.featureInfo.innerHTML = `<div style="font-weight:900;font-size:15px">${selectedRecipe.name.toUpperCase()}</div><div class="tabular" style="font-size:11.5px;font-weight:800;color:#7c4128">${featSum.costText} · <span class="counter-pill">${selectedRecipe.tag}</span></div>`;
  view.craftBtn.disabled = !featSum.craftable;
  view.craftBtn.style.opacity = featSum.craftable ? '1' : '0.5';
  view.craftBtn.onclick = () => view.callbacks.onCraft && view.callbacks.onCraft(selectedRecipe.id);

  view.grid.innerHTML = '';
  for (const r of list) {
    const sum = getRecipeSummary(r, world.inventory);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = `recipe-card ${r.id === selectedRecipe.id ? 'selected' : ''}`;
    card.innerHTML = `<div class="recipe-title">${r.name}</div><div class="recipe-cost tabular">${sum.costText}</div><div class="counter-pill">${r.tag}</div>`;
    card.addEventListener('click', () => {
      world.selectedRecipeId = r.id;
      if (sum.craftable && view.callbacks.onCraft) view.callbacks.onCraft(r.id);
      updateCraftAlmanacView(view, world);
    });
    view.grid.appendChild(card);
  }

  const budget = computeWaterBudget(world);
  const night = world.clock?.nightNumber ?? 4;
  view.budgetLabel.textContent = `NIGHT ${night} WATER BUDGET · WELL ${((budget.wellLevel ?? 62) * 0.05).toFixed(1)} m`;
  view.budgetBar.innerHTML =
    `<div class="budget-seg drink" style="width:${budget.drinkPct}%">DRINK ${budget.drinkPct}%</div>` +
    `<div class="budget-seg steam" style="width:${budget.steamPct}%">STEAM ${budget.steamPct}%</div>` +
    `<div class="budget-seg reserve" style="width:${budget.reservePct}%">RESERVE ${budget.reservePct}%</div>`;
}
