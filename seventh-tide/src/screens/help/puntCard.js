// The punt and the three thrown things, in one strip.
import { picture } from '../../hud/icons/picture.js';
import { TOOL_WORDS } from '../../hud/belt/toolWords.js';

const card = (id, name, what) => '<div class="kit">' + picture(id) + '<span><b>' + name + '</b> ' + what + '</span></div>';
const use = (id) => TOOL_WORDS[id].use.replace(/^F /, '');

/** puntStrip() -> HTML */
export function puntStrip() {
  return '<div class="kits">' + card('punt', 'Punt', 'poles over water too deep to wade; holds 12') + card('bolas', 'Bolas', use('bolas')) + card('firepot', 'Fire pot', use('firepot')) + card('whistle', 'Whistle', use('whistle')) + '</div>';
}
