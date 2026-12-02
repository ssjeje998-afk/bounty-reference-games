import { getSvgIcon } from './svgIcons.js';

export function createVitalsPanel() {
  const root = document.createElement('section');
  root.className = 'hud-vitals parchment-card';

  const rows = [
    { key: 'hp', icon: 'heart', cls: 'hp', label: 'HEALTH' },
    { key: 'hunger', icon: 'hunger', cls: 'hunger', label: 'HUNGER' },
    { key: 'water', icon: 'water', cls: 'water', label: 'WATER' },
    { key: 'heat', icon: 'heat', cls: 'heat', label: 'TEMP' },
  ];

  const refs = {};
  for (const r of rows) {
    const row = document.createElement('div');
    row.className = 'vital-row';
    row.setAttribute('aria-label', r.label);

    const icon = document.createElement('span');
    icon.className = 'vital-icon';
    icon.innerHTML = getSvgIcon(r.icon, 16);

    const label = document.createElement('span');
    label.className = 'vital-label';
    label.textContent = r.label;

    const track = document.createElement('div');
    track.className = 'vital-track';
    const fill = document.createElement('div');
    fill.className = `vital-fill ${r.cls}`;
    fill.style.width = '100%';
    const seg = document.createElement('div');
    seg.className = 'vital-seg-overlay';
    track.append(fill, seg);

    const val = document.createElement('span');
    val.className = 'vital-val tabular';
    val.textContent = '100';

    row.append(icon, label, track, val);
    root.appendChild(row);
    refs[r.key] = { fill, val };
  }

  return { root, refs };
}

export function updateVitalsPanel(panel, world) {
  if (!panel || !world?.player) return;
  const p = world.player;
  const hp = Math.max(0, Math.min(100, Math.round(p.health ?? 0)));
  const hunger = Math.max(0, Math.min(100, Math.round(p.hunger ?? 0)));
  const water = Math.max(0, Math.min(100, Math.round(p.water ?? 0)));
  const tempC = Math.round(p.tempC ?? 24);
  const heatPct = Math.max(12, Math.min(100, Math.round(((tempC + 6) / 56) * 100)));

  panel.refs.hp.fill.style.width = `${hp}%`;
  panel.refs.hp.val.textContent = `${hp}`;

  panel.refs.hunger.fill.style.width = `${hunger}%`;
  panel.refs.hunger.val.textContent = `${hunger}`;

  panel.refs.water.fill.style.width = `${water}%`;
  panel.refs.water.val.textContent = `${water}`;

  panel.refs.heat.fill.style.width = `${heatPct}%`;
  panel.refs.heat.fill.className = `vital-fill ${tempC <= 8 ? 'frost' : 'heat'}`;
  panel.refs.heat.val.textContent = `${tempC}°C`;
}

export function getVitalsSnapshot(world) {
  return {
    hp: Math.round(world?.player?.health ?? 0),
    hunger: Math.round(world?.player?.hunger ?? 0),
    water: Math.round(world?.player?.water ?? 0),
    tempC: Math.round(world?.player?.tempC ?? 24),
    well: Math.round(world?.well?.level ?? 0),
  };
}
