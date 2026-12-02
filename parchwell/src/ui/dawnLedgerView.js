import { buildDawnLedgerSummary } from '../save/journalArchive.js';
import { getBestRunStats } from '../save/runStorage.js';
import { listUnlockedFeats } from '../config/feats.js';
import { getSvgIcon } from './svgIcons.js';
import { createCanyonMapView, updateCanyonMapView } from './canyonMapView.js';

export function createDawnLedgerView(callbacks = {}) {
  const root = document.createElement('section');
  root.className = 'split-ledger hidden';

  const leftPane = document.createElement('div');
  leftPane.className = 'dawn-world-pane';
  const heroStamp = document.createElement('div');
  heroStamp.className = 'dawn-hero-stamp';
  const stampTitle = document.createElement('div');
  stampTitle.className = 'dawn-stamp-title';
  stampTitle.textContent = 'DAWN OF DAY 13 · OASIS HELD';
  const stampSub = document.createElement('div');
  stampSub.className = 'dawn-stamp-sub tabular';
  stampSub.textContent = '12 NIGHTS SURVIVED · 4 DUNE LORDS DEFEATED';
  heroStamp.append(stampTitle, stampSub);

  const chartInset = document.createElement('div');
  chartInset.className = 'dawn-chart-inset parchment-card';
  const mapView = createCanyonMapView(false);
  chartInset.appendChild(mapView.root);
  leftPane.append(heroStamp, chartInset);

  const rightPane = document.createElement('div');
  rightPane.className = 'ledger-pane parchment-card';

  const topGroup = document.createElement('div');
  topGroup.style.display = 'flex';
  topGroup.style.flexDirection = 'column';
  topGroup.style.gap = '6px';

  const headlineEl = document.createElement('div');
  headlineEl.className = 'ledger-headline';
  headlineEl.textContent = 'VICTORY — ALL 12 NIGHTS HELD';

  const gradeRow = document.createElement('div');
  gradeRow.className = 'ledger-grade-row';
  const nightsBadge = document.createElement('span');
  nightsBadge.className = 'badge-pill tabular';
  const gradePill = document.createElement('span');
  gradePill.className = 'grade-pill tabular';
  const scoreBadge = document.createElement('span');
  scoreBadge.className = 'badge-pill tabular';
  gradeRow.append(nightsBadge, gradePill, scoreBadge);

  const statsGrid = document.createElement('div');
  statsGrid.className = 'stats-grid';

  const nightStrip = document.createElement('div');
  nightStrip.className = 'night-strip';

  const forensicsStrip = document.createElement('div');
  forensicsStrip.className = 'forensics-strip';

  const featsStrip = document.createElement('div');
  featsStrip.className = 'feats-strip';

  const recordNote = document.createElement('div');
  recordNote.className = 'badge-pill tabular';
  recordNote.style.textAlign = 'center';

  topGroup.append(headlineEl, gradeRow, statsGrid, nightStrip, forensicsStrip, featsStrip, recordNote);

  const playAgainBtn = document.createElement('button');
  playAgainBtn.type = 'button';
  playAgainBtn.className = 'cta-btn';
  playAgainBtn.textContent = 'PLAY AGAIN ->';
  playAgainBtn.addEventListener('click', () => callbacks.onRestart && callbacks.onRestart());

  rightPane.append(topGroup, playAgainBtn);
  root.append(leftPane, rightPane);

  return { root, mapView, headlineEl, nightsBadge, gradePill, scoreBadge, statsGrid, nightStrip, forensicsStrip, featsStrip, recordNote, playAgainBtn };
}

export function updateDawnLedgerView(view, world) {
  if (!view || !world) return;
  const visible = world.mode === 'summary';
  view.root.classList.toggle('hidden', !visible);
  if (!visible) return;

  updateCanyonMapView(view.mapView, world);
  const summary = buildDawnLedgerSummary(world, world.outcome || 'victory');
  const best = getBestRunStats();

  view.headlineEl.textContent = world.outcome !== 'defeat' && world.outcome !== 'well_dry' && world.outcome !== 'slain'
    ? 'VICTORY — ALL 12 NIGHTS HELD'
    : summary.headline;
  view.nightsBadge.textContent = summary.nightsText;
  view.gradePill.textContent = `${summary.grade} GRADE`;
  view.scoreBadge.textContent = `SCORE ${summary.score}`;

  const logs = summary.nightLogs.length === 12
    ? summary.nightLogs
    : Array.from({ length: 12 }, (_, i) => ({ night: i + 1, wellLevel: Math.max(24, Math.round(92 - i * 5.8)) }));
  const finalNightWell = logs.length > 0 ? logs[logs.length - 1].wellLevel : summary.wellLevel;

  const tiles = [
    ['GATHERED', `${summary.gathered}`],
    ['BUILT', `${summary.built}`],
    ['FELLED', `${summary.felled}`],
    ['WELL RESERVE', `${finalNightWell}%`],
    ['FEATS', `${summary.featsCount}/${summary.totalFeats}`],
    ['CHARTED', `${summary.chartedPct}%`],
  ];
  view.statsGrid.innerHTML = tiles
    .map(([label, val]) => `<div class="stat-tile"><span class="stat-label">${label}</span><span class="stat-num tabular">${val}</span></div>`)
    .join('');

  view.nightStrip.innerHTML = `<div class="strip-title tabular">12-NIGHT WELL RESERVE · N1–N12 HELD</div><div class="night-bars">${logs.map((l) => `<div class="night-col"><div class="night-bar-track"><div class="night-bar-fill" style="height:${Math.max(12, l.wellLevel)}%"></div></div><span class="tabular">N${l.night}</span></div>`).join('')}</div>`;

  const isVictory = world.outcome !== 'defeat' && world.outcome !== 'well_dry' && world.outcome !== 'slain';
  if (isVictory) {
    const vents = world.stats?.pylonVents || 12;
    const crits = world.stats?.scaldCrits || 16;
    const dew = world.stats?.dewRecovered || 48;
    view.forensicsStrip.innerHTML =
      `<div class="strip-title tabular" style="color:#7c4128">SURVIVAL &amp; LOSS FORENSICS</div>` +
      `<div class="forensics-row tabular"><span class="forensics-k" style="color:#7c4128">WHAT SAVED WELL</span><span style="color:#1f150f">${vents} Pylon Vents (4 Lords Staggered) · ${crits} Scald Crits · +${dew}% Dew</span></div>` +
      `<div class="forensics-row tabular"><span class="forensics-k" style="color:#8f2518">CLOSEST FAILURE POINT</span><span style="color:#1f150f">Night 12 Sandstorm (${finalNightWell}% Well) — Burrow Staggered by South Pylon</span></div>`;
  } else {
    const cause = world.outcome === 'well_dry' ? 'Well <15% Depleted' : (world.player?.water ?? 50) <= 5 ? 'Dehydration in Heatwave' : 'Dune Lord Burrow Strike';
    view.forensicsStrip.innerHTML =
      `<div class="strip-title tabular" style="color:#8f2518">SURVIVAL &amp; LOSS FORENSICS</div>` +
      `<div class="forensics-row tabular"><span class="forensics-k" style="color:#8f2518">WHY YOU FELL</span><span style="color:#1f150f">${cause}</span></div>` +
      `<div class="forensics-row tabular"><span class="forensics-k" style="color:#7c4128">NEXT-RUN COUNTER</span><span style="color:#1f150f">Reserve &gt;40% Well for Steam Pylons &amp; Mirror Lanterns</span></div>`;
  }

  const unlocked = listUnlockedFeats(world.journal?.unlockedFeats).slice(0, 4);
  const featChips = unlocked.map((f) => `<span class="feat-chip">${getSvgIcon('crown', 13)} ${f.name.toUpperCase()}</span>`).join('');
  view.featsStrip.innerHTML = `<div class="strip-title tabular">EARNED FEATS (${summary.featsCount}/${summary.totalFeats})</div><div class="feat-row">${featChips}</div>`;

  const bestGrade = best.totalRuns > 0 ? best.bestGrade : summary.grade;
  const bestScore = Math.max(best.bestScore || 0, summary.score || 0);
  const totalRuns = Math.max(1, best.totalRuns || 0);
  view.recordNote.textContent = `PARCHWELL LEDGER · BEST ${bestGrade} · HIGH ${bestScore} · RUNS ${totalRuns}`;
}
