// World-anchored labels over the 3D roof (anchors arrive already projected to CSS px) and the little toasts
// (+2 water, +26c) that rise from a cell and fade. Pills are kept inside the free play area, nudged apart so
// they never overlap, and tied to their anchor by a leader line. Elements are reused and only moved each frame.
import { icon, esc } from './icons.js';

const TONE_ICON = { ripe: 'sun', thirsty: 'drop', shade: 'shade', frost: 'frost', sown: 'seeds', order: 'order', info: 'sprout' };
const TOAST_ICON = { water: 'drop', coin: 'coin', grow: 'sprout' };
const GAP = 4;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
let fontEpoch = 0; // pill sizes are re-measured once the web fonts arrive
document.fonts?.addEventListener?.('loadingdone', () => { fontEpoch++; });

function layer(container, cls) {
  let el = container.querySelector(':scope > .' + cls);
  if (!el) { el = document.createElement('div'); el.className = cls; container.appendChild(el); }
  return el;
}

/** Keep one element per key; rebuild an element's markup only when its content changes. */
function syncKeyed(root, list, keyOf, markup) {
  const byKey = root._byKey || (root._byKey = new Map());
  const seen = new Set(), out = [];
  list.forEach((item, i) => {
    const key = keyOf(item, i);
    seen.add(key);
    let rec = byKey.get(key);
    if (!rec) { rec = { el: document.createElement('div'), html: '' }; root.appendChild(rec.el); byKey.set(key, rec); }
    const html = markup(item);
    if (html !== rec.html) { rec.html = html; rec.el.innerHTML = html; rec.size = null; }
    out.push([rec, item]);
  });
  for (const [key, rec] of byKey) if (!seen.has(key)) { rec.el.remove(); byKey.delete(key); }
  return out;
}

const tagMarkup = (t) => `<div class="tag-pill"><span class="chip">${icon(TONE_ICON[t.tone] || 'sprout')}${esc(t.chip)}</span><b>${esc(t.title)}</b>${t.sub ? `<span class="sub">${esc(t.sub)}</span>` : ''}</div><i class="tag-stem"></i><i class="tag-dot"></i>`;

const overlaps = (a, x, y, w, h) => x < a.x + a.w + GAP && a.x < x + w + GAP && y < a.y + a.h + GAP && a.y < y + h + GAP;

/** area = { left, top, right, bottom } in CSS px: the part of the screen the HUD leaves free.
 *  avoid = boxes { x, y, w, h } the pills must not cover (the toasts). */
export function renderTags(container, tags = [], area = null, avoid = []) {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
  const A = area || { left: GAP, top: GAP, right: innerWidth - GAP, bottom: innerHeight - GAP };
  const boxes = syncKeyed(layer(container, 'tag-layer'), tags.filter((t) => t.visible !== false), (t, i) => t.id ?? i, tagMarkup).map(([rec, t]) => {
    rec.el.className = `tag tone-${t.tone || 'info'}`;
    const pill = rec.el.firstChild;
    if (!rec.size || rec.epoch !== fontEpoch) { rec.size = [pill.offsetWidth, pill.offsetHeight]; rec.epoch = fontEpoch; }
    const [w, h] = rec.size, lift = (t.lift ? 4.1 : 2.3) * rem;
    return { rec, t, w, h, x: clamp(t.x - w / 2, A.left, A.right - w), y: clamp(t.y - lift - h, A.top, A.bottom - h) };
  });
  // Place pills one by one (front-most anchors first) at the free spot nearest their wish: beside or
  // above/below whatever is already placed, never over another pill or a toast.
  const placed = [...avoid];
  boxes.sort((a, b) => b.t.y - a.t.y);
  for (const b of boxes) {
    const xs = [b.x], ys = [b.y];
    for (const a of placed) { xs.push(a.x - b.w - GAP, a.x + a.w + GAP); ys.push(a.y - b.h - GAP, a.y + a.h + GAP); }
    let best = null, bestCost = Infinity;
    for (const x0 of xs) for (const y0 of ys) {
      const x = clamp(x0, A.left, A.right - b.w), y = clamp(y0, A.top, A.bottom - b.h);
      const cost = 2.2 * Math.abs(x - b.x) + Math.abs(y - b.y); // prefer stacking vertically
      if (cost < bestCost && !placed.some((a) => overlaps(a, x, y, b.w, b.h))) { best = [x, y]; bestCost = cost; }
    }
    if (best) [b.x, b.y] = best;
    placed.push(b);
  }
  for (const { rec, t, w, h, x, y } of boxes) {
    const [pill, stem, dot] = rec.el.children;
    pill.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    dot.style.transform = `translate3d(${t.x.toFixed(1)}px,${t.y.toFixed(1)}px,0)`;
    // Leader from the pill's nearest edge to the anchor.
    const sx = clamp(t.x, x + 0.9 * rem, x + w - 0.9 * rem), sy = t.y >= y + h ? y + h : t.y <= y ? y : null;
    stem.style.display = sy == null ? 'none' : '';
    if (sy != null) {
      const dx = t.x - sx, dy = t.y - sy;
      stem.style.width = `${Math.hypot(dx, dy).toFixed(1)}px`;
      stem.style.transform = `translate3d(${sx.toFixed(1)}px,${sy.toFixed(1)}px,0) rotate(${Math.atan2(dy, dx).toFixed(3)}rad)`;
    }
  }
}

/** Toasts: with `life` (seconds, fades out over 1.1-1.6 s) or `t` (0..1) the game loop moves and fades them;
 *  without either they rise and fade by CSS animation from a fixed spot. Kept inside `area`; returns their
 *  boxes so the tag pills can keep clear of them. */
export function renderToasts(container, toasts = [], area = null) {
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 10;
  const progress = (t) => (typeof t.t === 'number' ? t.t : typeof t.life === 'number' ? t.life / 1.6 : null);
  const recs = syncKeyed(layer(container, 'toast-layer'), toasts, (t, i) => t.id ?? (progress(t) == null ? `${t.text}|${Math.round(t.x)}|${Math.round(t.y)}` : i),
    (t) => `<span>${icon(TOAST_ICON[t.tone] || 'sprout')}${esc(t.text)}</span>`);
  return recs.map(([{ el }, t]) => {
    const p = progress(t), w = (String(t.text).length * 0.72 + 2.6) * rem, h = 2.2 * rem;
    const x = area ? clamp(t.x, area.left + w / 2, area.right - w / 2) : t.x, y = area ? clamp(t.y, area.top + h / 2, area.bottom - h / 2) : t.y;
    el.className = `toast tone-${t.tone || 'grow'}${p == null ? '' : ' driven'}`;
    el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)${p != null && p < 0.08 ? ` scale(${(0.6 + p * 5).toFixed(2)})` : ''}`;
    el.style.opacity = p == null ? '' : String(p < 0.7 ? 1 : Math.max(0, (1 - p) / 0.3));
    return { x: x - w / 2, y: y - h / 2, w, h };
  });
}
