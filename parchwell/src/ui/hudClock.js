import { formatClockReadout } from '../world/dayNightCycle.js';
import { getSvgIcon } from './svgIcons.js';

export function createClockPanel() {
  const root = document.createElement('section');
  root.className = 'hud-clock parchment-card';

  const top = document.createElement('div');
  top.className = 'clock-top';

  const iconWrap = document.createElement('span');
  iconWrap.className = 'clock-icon';
  iconWrap.innerHTML = getSvgIcon('moon', 20);

  const textWrap = document.createElement('div');
  const phaseEl = document.createElement('div');
  phaseEl.className = 'clock-phase tabular';
  const subEl = document.createElement('div');
  subEl.className = 'clock-sub tabular';
  textWrap.append(phaseEl, subEl);

  top.append(iconWrap, textWrap);

  const dawnEl = document.createElement('div');
  dawnEl.className = 'clock-dawn tabular';

  const wellRow = document.createElement('div');
  wellRow.className = 'clock-well-row tabular';
  const wellTextEl = document.createElement('span');
  wellTextEl.textContent = 'WELL DEPTH 3.1 m · MIN 2.0 m';
  const wellDeltaEl = document.createElement('span');
  wellDeltaEl.className = 'clock-well-delta';
  wellDeltaEl.textContent = '+1.1 m SAFE';
  wellRow.append(wellTextEl, wellDeltaEl);

  const wellTrack = document.createElement('div');
  wellTrack.className = 'clock-well-track';
  const wellFillEl = document.createElement('div');
  wellFillEl.className = 'clock-well-fill';
  wellFillEl.style.width = '62%';
  const minMark = document.createElement('div');
  minMark.className = 'clock-well-min-mark';
  wellTrack.append(wellFillEl, minMark);

  root.append(top, dawnEl, wellRow, wellTrack);
  return { root, iconWrap, phaseEl, subEl, dawnEl, wellTextEl, wellDeltaEl, wellFillEl, lastIcon: 'moon' };
}

export function updateClockPanel(panel, world) {
  if (!panel || !world?.clock) return;
  const readout = formatClockReadout(world.clock);
  const weather = world.weather || world.weatherDirector?.current;
  const weatherLabel = weather?.label || 'HEATWAVE';
  const tempC = Math.round(world.player?.tempC ?? 32);
  const evapText = `EVAP ×${(weather?.evaporationMult ?? 1.0).toFixed(2)}`;
  const phase = world.clock.phase;
  const wantIcon = phase === 'night' ? 'moon' : 'sun';

  if (panel.lastIcon !== wantIcon) {
    panel.lastIcon = wantIcon;
    panel.iconWrap.innerHTML = getSvgIcon(wantIcon, 20);
  }

  panel.phaseEl.textContent = `${readout.phaseLabel} · ${readout.timeText}`;
  if (phase === 'night') {
    panel.subEl.textContent = `${tempC}°C NIGHT CHILL · ${weatherLabel}`;
    panel.dawnEl.textContent = `${readout.dawnHint} · ${evapText}`;
  } else {
    panel.subEl.textContent = `${tempC}°C ${weatherLabel}`;
    panel.dawnEl.textContent = `PARCHWELL BASIN · ${evapText} · #${world.seed ?? 42}`;
  }

  const wellPct = Math.max(0, Math.min(100, Math.round(world.well?.level ?? 62)));
  const depthM = ((world.well?.level ?? 62) / 100) * 5.0;
  const marginM = depthM - 2.0;
  panel.wellTextEl.textContent = `WELL DEPTH ${depthM.toFixed(1)} m · MIN 2.0 m`;
  panel.wellDeltaEl.textContent = marginM >= 0 ? `+${marginM.toFixed(1)} m SAFE` : `${marginM.toFixed(1)} m DRY!`;
  panel.wellDeltaEl.classList.toggle('low', marginM < 0);
  panel.wellFillEl.style.width = `${wellPct}%`;
}

export function formatClockBannerText(world) {
  const readout = formatClockReadout(world?.clock);
  const weather = world?.weather || world?.weatherDirector?.current;
  return `${readout.phaseLabel} · ${readout.timeText} · ${Math.round(world?.player?.tempC ?? 32)}°C ${weather?.label || ''}`;
}
