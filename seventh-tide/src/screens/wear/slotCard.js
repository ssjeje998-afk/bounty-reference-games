// One slot of clothing: the garments that contend for it, with what each trades.
import { make, hang } from '../../hud/dom/make.js';
import { picture } from '../../hud/icons/picture.js';

/** slotCard(slot, onWear, onTakeOff) -> element */
export function slotCard(slot, onWear, onTakeOff) {
  const el = make('div', 'slot', '<h3>' + slot.name + '<span>' + (slot.worn ? '' : slot.bare) + '</span></h3>');
  const row = make('div', 'slot-row');
  for (const o of slot.options) {
    const state = o.worn ? 'WORN' : o.owned ? 'WEAR' : '';
    const b = make('button', 'garment' + (o.worn ? ' worn' : o.owned ? '' : ' unmade'), '<span class="garment-pic">' + picture(o.id) + '</span><b>' + o.name + '</b><span class="garment-says">' + o.answers + '</span><em>' + state + '</em>');
    b.type = 'button';
    b.disabled = !o.owned;
    b.addEventListener('click', () => (o.worn ? onTakeOff(slot.id) : onWear(o.id)));
    row.appendChild(b);
  }
  return hang(el, row);
}
