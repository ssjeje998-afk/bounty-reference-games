// Every creature and the short answer to it; the bestiary has the rest.
import { picture } from '../../hud/icons/picture.js';
import { CREATURES } from '../../hud/read/rosterRead.js';

/** creatureCards() -> HTML */
export function creatureCards() {
  return '<div class="foes">' + CREATURES.map((c) => '<div class="foe"><span class="foe-pic">' + picture(c.id) + '</span><b>' + c.name + '</b><span class="foe-answer">' + c.short + '</span></div>').join('') + '</div>';
}
