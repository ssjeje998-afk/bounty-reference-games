// Hand-drawn inline SVG icons for the HUD: weather, tools, coins, water, calendar marks.
// icon(name) returns SVG markup on a 24-unit grid; shapes inherit an ink outline so they stay crisp at 12 px.

const CLOUD = 'M7 18h10.5a3.5 3.5 0 0 0 .3-7 5 5 0 0 0-9.6 1A3 3 0 0 0 7 18z';
const RAYS = 'M12 1.8v2.6M12 19.6v2.6M1.8 12h2.6M19.6 12h2.6M4.8 4.8l1.8 1.8M17.4 17.4l1.8 1.8M4.8 19.2l1.8-1.8M17.4 6.6l1.8-1.8';
const NO = 'stroke="none"';

const GLYPHS = {
  sun: `<path d="${RAYS}"/><circle cx="12" cy="12" r="5.2" fill="#f4c13d"/>`,
  heat: `<path d="${RAYS}" stroke="#b4533c" stroke-width="2"/><circle cx="12" cy="12" r="5.6" fill="#e8743c"/>`,
  cloud: `<circle cx="8.5" cy="9" r="4.2" fill="#f4c13d"/><path d="${CLOUD}" fill="#fff"/>`,
  rain: `<path d="${CLOUD}" transform="translate(0 -3.5)" fill="#e4edf3"/><path d="M8.5 17.5l-1.3 3.6M12.5 17.5l-1.3 3.6M16.5 17.5l-1.3 3.6" stroke="#2f86cf" stroke-width="2.2"/>`,
  storm: `<path d="${CLOUD}" transform="translate(0 -3.5)" fill="#8f99a6"/><path d="M13 13l-4 5h3l-1.2 4.5 4.7-6.2h-3l1.2-3.3z" fill="#f4c13d"/>`,
  wind: `<path d="M3 9h10a3 3 0 1 0-3-3M3 13.5h14.5a3 3 0 1 1-3 3M3 18h6" stroke-width="2"/>`,
  frost: `<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2" stroke="#2f86cf" stroke-width="2"/>`,
  can: `<path d="M6.6 10.5V8a3 3 0 0 1 6 0v2.5" stroke-width="1.9"/><path d="M14 15.4l5.4-6 1.5 1.3-6.4 7.2z" fill="#4f8a5b"/><ellipse cx="20.6" cy="8.6" rx="1.5" ry="2.5" transform="rotate(42 20.6 8.6)" fill="#d8794a"/><path d="M3.8 10.5h10.4v8.6a1.6 1.6 0 0 1-1.6 1.6H5.4a1.6 1.6 0 0 1-1.6-1.6z" fill="#5f9a6a"/><path d="M3.8 13.4h10.4" stroke-width="1.2"/>`,
  seeds: `<path d="M5.5 5.2l1.6-2.2 1.6 2.2 1.6-2.2 1.7 2.2 1.6-2.2 1.6 2.2 1.6-2.2 1.7 2.2V21h-13z" fill="#fffaf0"/><path d="M5.5 5.2h13v3.3h-13z" fill="#d8794a"/><path d="M12 18.5v-5" stroke="#4a7a36"/><path d="M12 14c-2.8.2-4-1.4-4-3 2.2-.1 3.9 1 4 3zM12 13.2c2.6.2 3.8-1.3 3.8-2.8-2.1-.1-3.7 1-3.8 2.8z" fill="#7a9a64"/>`,
  hands: `<circle cx="9.5" cy="9.6" r="2.6" fill="#d8452e"/><circle cx="14.6" cy="9.2" r="2.4" fill="#8bbf4f"/><path d="M6.5 11a5.5 5.5 0 0 1 11 0" stroke-width="1.8"/><path d="M3.5 11h17l-1.9 8.6a1.6 1.6 0 0 1-1.6 1.3H7a1.6 1.6 0 0 1-1.6-1.3z" fill="#c98a4b"/><path d="M8.5 13.5l.6 5M12 13.5v5M15.5 13.5l-.6 5" stroke-width="1.2"/>`,
  trowel: `<path d="M10.5 13.5l.8-4.4C13.4 6 16.8 4 20.3 3.7c-.3 3.5-2.3 6.9-5.4 9l-4.4.8z" fill="#c4cbd2"/><path d="M11 13l-2.2 2.2"/><rect x="2.4" y="16.4" width="8" height="3.2" rx="1.6" transform="rotate(-45 6.4 18)" fill="#a8643a"/>`,
  coin: `<circle cx="12" cy="12" r="8.6" fill="#e3a73a"/><circle cx="12" cy="12" r="5.6" stroke="#a8711c" stroke-width="1.4"/><path d="M13.6 9.8a2.6 2.6 0 1 0 0 4.4" stroke="#7a4e12"/>`,
  drop: `<path d="M12 2.8c3.6 4.6 6.2 7.8 6.2 11.3a6.2 6.2 0 0 1-12.4 0c0-3.5 2.6-6.7 6.2-11.3z" fill="#2f86cf"/><path d="M9.3 14.2a2.8 2.8 0 0 0 2.2 2.8" stroke="#fff"/>`,
  clock: `<circle cx="12" cy="12" r="8.6" fill="#fffaf0"/><path d="M12 7v5l3.4 2" stroke="#b4533c" stroke-width="2"/>`,
  crate: `<circle cx="8" cy="8.6" r="3.1" fill="#d8452e"/><circle cx="13.2" cy="7.6" r="3.1" fill="#8bbf4f"/><circle cx="17.6" cy="8.8" r="2.7" fill="#e58a3a"/><path d="M2.8 10.5h18.4V20a1 1 0 0 1-1 1H3.8a1 1 0 0 1-1-1z" fill="#c98a4b"/><path d="M2.8 14h18.4M2.8 17.5h18.4" stroke-width="1.2"/>`,
  market: `<path d="M5 9.5V20M19 9.5V20M3 20.4h18"/><rect x="6.5" y="14" width="11" height="3" fill="#e3a73a"/><path d="M3.5 4h17l1 5.5h-19z" fill="#b4533c"/><path d="M9.2 4l-.7 5.5M12 4v5.5M14.8 4l.7 5.5" stroke="#fffaf0" stroke-width="1.5"/>`,
  fair: `<path d="M9 13.5l-2.6 7.4 3-1.4 1.6 2.5 1-7.2M15 13.5l2.6 7.4-3-1.4-1.6 2.5-1-7.2" fill="#b4533c"/><circle cx="12" cy="9.6" r="6.6" fill="#e3a73a"/><circle cx="12" cy="9.6" r="3.4" fill="#fffaf0"/>`,
  order: `<path d="M9 2.8c-1 1.4 1 2.4 0 4M12.6 2.8c-1 1.4 1 2.4 0 4" stroke="#b4533c"/><path d="M15.6 10.5h1.6a2.6 2.6 0 0 1 0 5.2h-1.6"/><path d="M4.6 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z" fill="#fffaf0"/><path d="M3.5 21h14"/>`,
  butt: `<rect x="4.5" y="3.5" width="15" height="17.5" rx="3" fill="#5d8aa8"/><path d="M4.6 8.5h14.8M4.6 16h14.8" stroke-width="1.4"/><path d="M19.5 18h2v2.4"/>`,
  shade: `<path d="M3 21h18"/><path d="M13.5 21h7.5l-2.5-6h-5z" fill="#6c6aa8" opacity=".55" ${NO}/><path d="M6 21V8l2.5-5L11 8v13z" fill="#b4533c"/><circle cx="8.5" cy="10.5" r="1.4" fill="#fffaf0" ${NO}/>`,
  bolt: `<path d="M13.5 2.5L5.5 13.5h5.2l-1.6 8 8.4-11.3h-5.3z" fill="#f4c13d"/>`,
  sprout: `<path d="M12 21v-8" stroke="#4a7a36" stroke-width="2"/><path d="M12 13.5C7.5 13.8 5 11 5 8c3.8-.3 6.8 1.8 7 5.5zM12 12c4.2.2 6.8-2.3 6.8-5.3-3.6-.2-6.5 1.8-6.8 5.3z" fill="#7a9a64"/>`,
  pot: `<path d="M7 3.5h10l-1 3.2H8z" fill="#d8794a"/><path d="M8.3 6.7h7.4l1.5 14H6.8z" fill="#b4533c"/><path d="M7.6 12h8.8" stroke-width="1.2"/>`,
};

export function icon(name, cls = '') {
  return `<svg class="ic${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" fill="none" stroke="#2a2723" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${GLYPHS[name] || GLYPHS.sprout}</svg>`;
}

/** Thumbnail <img> when a data URL exists, else a fitting icon. */
export function thumb(src, fallback = 'sprout', cls = 'th') {
  return src ? `<img class="${cls}" src="${src}" alt="">` : icon(fallback, cls);
}

export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const fmt = (n) => Math.round(n ?? 0).toLocaleString('en-GB');
