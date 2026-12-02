const ICON_PATHS = {
  heart: '<path d="M12 20s-7-4.5-9-8.8C1.5 8 3.6 4.5 7 4.5c2 0 3.7 1.1 5 2.7 1.3-1.6 3-2.7 5-2.7 3.4 0 5.5 3.5 4 6.7C19 15.5 12 20 12 20z" fill="#d9483b" stroke="#231811" stroke-width="1.8"/>',
  hunger: '<path d="M5 14c0 3.5 3.1 6 7 6s7-2.5 7-6H5zm7-10c2.2 0 4 2.4 4 6H8c0-3.6 1.8-6 4-6z" fill="#c96d44" stroke="#231811" stroke-width="1.8"/>',
  water: '<path d="M12 3s6 6.8 6 11a6 6 0 1 1-12 0c0-4.2 6-11 6-11z" fill="#2ec4b6" stroke="#231811" stroke-width="1.8"/>',
  heat: '<path d="M10 4a2 2 0 0 1 4 0v9.2a4 4 0 1 1-4 0V4z" fill="#ffba49" stroke="#231811" stroke-width="1.8"/><circle cx="12" cy="16.5" r="2" fill="#d9483b"/>',
  well: '<circle cx="12" cy="12" r="8" fill="#6df2e3" stroke="#231811" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="#137a76"/>',
  steam: '<path d="M7 18h10M8 14c0-2 2-3 2-5s-1.5-3-1.5-3M14 14c0-2 2-3 2-5s-1.5-3-1.5-3" fill="none" stroke="#167a72" stroke-width="2.2" stroke-linecap="round"/>',
  sun: '<circle cx="12" cy="12" r="5" fill="#ffba49" stroke="#231811" stroke-width="1.8"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" stroke="#231811" stroke-width="1.8" stroke-linecap="round"/>',
  moon: '<path d="M16.5 15.5A7 7 0 0 1 9.5 5a7 7 0 1 0 9.5 9.5c-.8.6-1.6.9-2.5 1z" fill="#dfe8ff" stroke="#231811" stroke-width="1.8"/>',
  reeds: '<path d="M8 20V6M12 20V4M16 20V7" stroke="#4a8c56" stroke-width="2.6" stroke-linecap="round"/>',
  flint: '<polygon points="12,3 20,10 17,20 7,20 4,11" fill="#8a8278" stroke="#231811" stroke-width="1.8"/>',
  copper: '<polygon points="6,7 16,4 20,13 13,20 5,16" fill="#c9853b" stroke="#231811" stroke-width="1.8"/>',
  sunglass: '<polygon points="12,2 18,10 15,21 9,21 6,10" fill="#ffba49" stroke="#231811" stroke-width="1.8"/>',
  flask: '<path d="M9 3h6v3l4 5v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-8l4-5V3z" fill="#2ec4b6" stroke="#231811" stroke-width="1.8"/>',
  dates: '<ellipse cx="9" cy="13" rx="4" ry="6" fill="#9c4c2a" stroke="#231811" stroke-width="1.7"/><ellipse cx="15" cy="11" rx="4" ry="5.5" fill="#c96d44" stroke="#231811" stroke-width="1.7"/>',
  pylon: '<rect x="7" y="7" width="10" height="13" rx="2" fill="#c9853b" stroke="#231811" stroke-width="1.8"/><polygon points="12,2 17,7 7,7" fill="#6df2e3" stroke="#231811" stroke-width="1.6"/>',
  lance: '<path d="M4 20L17 7M14 5l5 5-6 1z" fill="#6df2e3" stroke="#231811" stroke-width="2" stroke-linecap="round"/>',
  lantern: '<rect x="8" y="8" width="8" height="10" rx="2" fill="#ffba49" stroke="#231811" stroke-width="1.8"/><path d="M7 8h10M9 20h6" stroke="#231811" stroke-width="2"/>',
  compass: '<circle cx="12" cy="12" r="9" fill="#f5ebd6" stroke="#231811" stroke-width="1.8"/><polygon points="12,5 15,12 12,19 9,12" fill="#d9483b"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" fill="#e09f52" stroke="#231811" stroke-width="1.8"/>',
  crown: '<path d="M4 18h16l-1.5-9-4.5 4-2-6-2 6-4.5-4z" fill="#ffba49" stroke="#231811" stroke-width="1.7"/>',
  skull: '<circle cx="12" cy="10" r="6" fill="#f5ebd6" stroke="#231811" stroke-width="1.8"/><rect x="9" y="16" width="6" height="4" fill="#f5ebd6" stroke="#231811" stroke-width="1.6"/>',
};

export function getSvgIcon(name, size = 18) {
  const body = ICON_PATHS[name] || ICON_PATHS.compass;
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
}

export function getItemIconSvg(itemId, size = 22) {
  const map = {
    reeds: 'reeds',
    flint: 'flint',
    copper: 'copper',
    sunglass: 'sunglass',
    flask: 'flask',
    dates: 'dates',
    pylon_kit: 'pylon',
    dew_kit: 'well',
    lantern_kit: 'lantern',
    palisade_kit: 'shield',
    steam_lance: 'lance',
    prism_spear: 'lance',
    mirror_shield: 'shield',
  };
  return getSvgIcon(map[itemId] || 'flint', size);
}

export function listIconNames() {
  return Object.keys(ICON_PATHS);
}

export function getBeltShortLabel(itemId) {
  const labels = {
    reeds: 'REEDS',
    flint: 'FLINT',
    copper: 'COPPER',
    sunglass: 'SUN-GLASS',
    flask: 'FLASKS',
    dates: 'DATES',
    pylon_kit: 'PYLON KIT',
    steam_lance: 'LANCE',
  };
  return labels[itemId] || String(itemId || '').toUpperCase();
}
