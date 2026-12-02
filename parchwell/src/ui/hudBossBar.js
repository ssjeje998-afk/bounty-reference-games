import { BUILDABLES, RECIPES } from '../config/recipes.js';
import { CREATURES } from '../config/creatures.js';
import { WEATHERS } from '../config/weathers.js';

export function createBossBannerPanel() {
  const root = document.createElement('div');
  root.className = 'hud-banner-wrap';

  const banner = document.createElement('div');
  banner.className = 'hud-banner';

  const title = document.createElement('div');
  title.className = 'hud-title';
  title.textContent = 'PARCHWELL';

  const hook = document.createElement('div');
  hook.className = 'hud-hook';
  hook.textContent = 'EVERY DROP DRAINS YOUR OASIS · BOILING STEAM SHRINKS YOUR ONLY WATER';

  const scope = document.createElement('div');
  scope.className = 'hud-scope tabular';
  scope.textContent = `12 NIGHTS · ${Object.keys(CREATURES).length} CREATURES · ${RECIPES.length} RECIPES · ${Object.keys(BUILDABLES).length} BUILDS · ${Object.keys(WEATHERS).length} WEATHERS · WATER = LIFE & STEAM`;
  banner.append(title, hook, scope);

  const bossBar = document.createElement('div');
  bossBar.className = 'hud-boss-bar hidden';

  const bossHead = document.createElement('div');
  bossHead.className = 'boss-head tabular';
  const bossName = document.createElement('span');
  bossName.textContent = 'SANDMAW · DUNE LORD 2 OF 4';
  const bossHpText = document.createElement('span');
  bossHpText.textContent = '165/240 · BURROWS <2.0 m WELL · STAGGERED ×2';
  bossHead.append(bossName, bossHpText);

  const track = document.createElement('div');
  track.className = 'boss-track';
  const fill = document.createElement('div');
  fill.className = 'boss-fill';
  fill.style.width = '100%';
  track.appendChild(fill);

  bossBar.append(bossHead, track);
  root.append(banner, bossBar);

  return { root, banner, title, hook, scope, bossBar, bossName, bossHpText, fill };
}

export function updateBossBannerPanel(panel, world) {
  if (!panel || !world) return;
  const boss = world.activeBoss;
  if (boss && boss.hp > 0) {
    panel.bossBar.classList.remove('hidden');
    const hp = Math.max(0, Math.round(boss.hp));
    const maxHp = Math.max(1, Math.round(boss.maxHp || 240));
    const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
    const lordOrd = boss.lordOrder || 2;
    const phase = boss.bossPhase || (hp <= maxHp * 0.72 ? 2 : 1);
    const staggered = Boolean(boss.staggered || boss.shellShattered || (boss.scaldTimer || 0) > 0);
    const statusTag = staggered ? 'STAGGERED ×2' : `PHASE ${phase}`;

    panel.bossName.textContent = `${(boss.name || 'SANDMAW').toUpperCase()} · DUNE LORD ${lordOrd} OF 4`;
    panel.bossHpText.textContent = `${hp}/${maxHp} · BURROWS <2.0 m WELL · ${statusTag}`;
    panel.fill.style.width = `${pct.toFixed(1)}%`;
  } else {
    panel.bossBar.classList.add('hidden');
  }
}

export function setBannerVisibility(panel, showBanner = true) {
  if (!panel?.banner) return;
  panel.banner.classList.toggle('hidden', !showBanner);
}

export function getActiveBossReadout(world) {
  const boss = world?.activeBoss;
  if (!boss || boss.hp <= 0) return null;
  return `${(boss.name || 'SANDMAW').toUpperCase()} · DUNE LORD ${boss.lordOrder || 2} OF 4 · ${Math.round(boss.hp)}/${Math.round(boss.maxHp || 240)}`;
}
