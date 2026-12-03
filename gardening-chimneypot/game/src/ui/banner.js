// The day's headline, hung as a ribbon under the calendar: one big line about the roof today, one line of advice.
import { icon, esc } from './icons.js';

const BANNER_ICON = { shade: 'shade', rain: 'rain', frost: 'frost', order: 'order', market: 'market', fair: 'fair', ripe: 'sun' };

export function renderBanner(b) {
  // Times and numbers in the headline are picked out in brick so the eye lands on them.
  const title = esc(b.title).replace(/(\d+:\d\d|\d+\s?[hL%c]?\b)/g, '<em>$1</em>');
  return `<div class="banner">
    <span class="banner-ic">${icon(BANNER_ICON[b.tone] || b.icon || 'shade')}</span>
    <div class="banner-tx"><h2>${title}</h2>${b.sub ? `<p>${esc(b.sub)}</p>` : ''}</div>
  </div>`;
}
