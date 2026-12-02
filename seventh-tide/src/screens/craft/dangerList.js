// The left margin of the Almanac: the dangers, with how many answers each page holds, red when one can be made now.
// It scrolls by whole rows; the type never shrinks.
import { make } from '../../hud/dom/make.js';
import { picture } from '../../hud/icons/picture.js';

const ROW = 43;

/** dangerList(dangers, onPick) -> { el, mark(id, { id: { all, ready } }) } */
export function dangerList(dangers, onPick) {
  const el = make('div', 'dangers');
  const rows = dangers.map((d) => {
    const b = make('button', 'danger', '<span class="danger-pic">' + picture(d.pic) + '</span><b>' + d.name + '</b><i></i>');
    b.type = 'button';
    b.addEventListener('click', () => onPick(d.id));
    el.appendChild(b);
    return b;
  });

  /** As many whole rows as the page has room for. */
  function fit() {
    const room = el.parentNode ? el.parentNode.clientHeight : 0;
    if (room > ROW) el.style.height = Math.floor(room / ROW) * ROW + 'px';
  }

  return {
    el,
    mark(id, counts) {
      fit();
      rows.forEach((b, i) => {
        const d = dangers[i];
        const n = counts[d.id] || { all: 0, ready: 0 };
        const on = d.id === id;
        if (on && !b.classList.contains('on')) el.scrollTop = Math.max(0, Math.round((b.offsetTop - el.offsetTop - el.clientHeight / 2) / ROW) * ROW);
        b.classList.toggle('on', on);
        b.classList.toggle('none', !n.ready);
        b.querySelector('i').textContent = n.all ? String(n.all) : '';
      });
    },
  };
}
