import { getBestRunStats } from '../save/runStorage.js';

export function createTitleOverlay(callbacks = {}) {
  const root = document.createElement('div');
  root.className = 'overlay-backdrop';

  const titleCard = document.createElement('section');
  titleCard.className = 'title-card parchment-card';

  const logo = document.createElement('div');
  logo.className = 'title-logo';
  logo.textContent = 'PARCHWELL';

  const tagline = document.createElement('div');
  tagline.className = 'title-tagline';
  tagline.textContent = 'EVERY DROP DRAINS YOUR OASIS · DRINK BY DAY, BOIL STEAM WALLS BY NIGHT';

  const badges = document.createElement('div');
  badges.className = 'title-badges';
  const seedBadge = document.createElement('span');
  seedBadge.className = 'badge-pill tabular';
  seedBadge.textContent = 'SEED #42';
  const bestBadge = document.createElement('span');
  bestBadge.className = 'badge-pill tabular';
  bestBadge.textContent = '12-NIGHT OASIS SURVIVAL';
  badges.append(seedBadge, bestBadge);

  const controls = document.createElement('div');
  controls.className = 'controls-grid';
  const entries = [
    'WASD — Move Basin',
    'Mouse — Aim Lance / Build',
    'LMB — Strike / Gather',
    'RMB — Dodge Roll',
    'Q — Drink Flask (+35 H2O)',
    'E — Vent Pylon (-18% Well)',
    'F — Interact / Refill Flask',
    '1–8 — Select Belt Slot',
    'B — Artificer Almanac',
    'M — Canyon Chart · P — Pause',
  ];
  controls.innerHTML = entries.map((line) => `<div>${line}</div>`).join('');

  const startBtn = document.createElement('button');
  startBtn.type = 'button';
  startBtn.className = 'cta-btn';
  startBtn.textContent = 'PLAY SURVIVAL ->';
  startBtn.addEventListener('click', () => callbacks.onStart && callbacks.onStart());

  titleCard.append(logo, tagline, badges, controls, startBtn);

  const pauseCard = document.createElement('section');
  pauseCard.className = 'title-card parchment-card hidden';
  const pauseTitle = document.createElement('div');
  pauseTitle.className = 'title-logo';
  pauseTitle.style.fontSize = '30px';
  pauseTitle.textContent = 'CAMP PAUSED';
  const resumeBtn = document.createElement('button');
  resumeBtn.type = 'button';
  resumeBtn.className = 'cta-btn';
  resumeBtn.textContent = 'RESUME ->';
  resumeBtn.addEventListener('click', () => callbacks.onResume && callbacks.onResume());
  const restartBtn = document.createElement('button');
  restartBtn.type = 'button';
  restartBtn.className = 'tab-btn';
  restartBtn.style.padding = '10px';
  restartBtn.textContent = 'RESTART RUN';
  restartBtn.addEventListener('click', () => callbacks.onRestart && callbacks.onRestart());
  pauseCard.append(pauseTitle, resumeBtn, restartBtn);

  root.append(titleCard, pauseCard);
  return { root, titleCard, pauseCard, seedBadge, bestBadge };
}

export function updateTitleOverlay(view, world) {
  if (!view || !world) return;
  const showTitle = world.mode === 'title' && !world.shotMode;
  const showPause = world.mode === 'playing' && world.paused && !world.shotMode;
  view.root.classList.toggle('hidden', !showTitle && !showPause);
  view.titleCard.classList.toggle('hidden', !showTitle);
  view.pauseCard.classList.toggle('hidden', !showPause);

  if (showTitle) {
    view.seedBadge.textContent = `SEED #${world.seed ?? 42}`;
    const best = getBestRunStats();
    view.bestBadge.textContent = best.totalRuns > 0
      ? `BEST ${best.bestGrade} · ${best.bestNights}/12 NIGHTS`
      : '64 RECIPES · 24 BUILDS · 16 CREATURES';
  }
}
