// The built things that act on a creature that comes near, each from its own line of data in
// build/pieces/trapsAlarmsAndScarecrow.js: a DEADFALL drops its log on one small thing; a BELL LINE rings at
// whatever passes it, which unmasks a posing liewood and puts a marker on anything the fog was hiding.
import { BUILDABLE_PIECES } from '../build/buildablePieces.js';
import { compassWord } from '../world/compassWords.js';
import { CREATURE_KINDS } from '../creatures/creatureKinds.js';
import { noteCountered } from '../score/nightsSurvived.js';
import { dropFromCreature } from './gatherFromTheFarGrounds.js';

export function trapsAndBellLinesAct(world, dt) {
  for (const creature of world.creatures) creature.belled = Math.max(0, (creature.belled ?? 0) - dt);
  for (const piece of world.pieces) {
    const kind = BUILDABLE_PIECES[piece.kind];
    if (piece.fallen) continue;
    if (kind.dropsOn && !piece.sprung) dropTheDeadfall(world, piece, kind.dropsOn);
    if (kind.rings) ringTheBellLine(world, piece, kind.rings);
  }
  world.pieces = world.pieces.filter((piece) => !piece.sprung);
}

function dropTheDeadfall(world, piece, rule) {
  for (const creature of world.creatures) {
    const made = CREATURE_KINDS[creature.kind];
    if (creature.gone || creature.under || made.crossesLight || made.weight > rule.heaviest) continue;
    if (Math.hypot(creature.x - piece.x, creature.z - piece.z) > rule.reach) continue;
    creature.gone = true;
    piece.sprung = true;
    world.stats.creaturesDriven += 1;
    world.stats.trapCatches += 1;
    if (creature.kind === 'runner' || creature.kind === 'pilfer') noteCountered(world, creature.kind);
    world.sounds.push('fall');
    world.shake = Math.max(world.shake, 0.3);
    world.puffs.push({ kind: 'dust', x: piece.x, z: piece.z, y: 0.3, age: 0 });
    world.floats.push({ text: `DEADFALL: ${made.name} CRUSHED`, x: piece.x, z: piece.z, age: 0, colour: '#ffe2a0', big: true });
    dropFromCreature(world, creature);
    return;
  }
}

function ringTheBellLine(world, piece, reach) {
  piece.rangFor = Math.max(0, (piece.rangFor ?? 0) - 1 / 60);
  for (const creature of world.creatures) {
    if (creature.gone || creature.kind === 'pilfer' || CREATURE_KINDS[creature.kind].crossesLight) continue;
    if (Math.hypot(creature.x - piece.x, creature.z - piece.z) > reach) continue;
    creature.belled = 5;
    if (creature.posing) {
      creature.posing = false;
      creature.unmaskedFor = 5;
      noteCountered(world, 'liewood');
    }
    if (piece.rangFor > 0) continue;
    piece.rangFor = 4;
    piece.wobble = 1;
    world.sounds.push('tick');
    world.floats.push({ text: `BELL LINE: ${CREATURE_KINDS[creature.kind].warnAs} TO THE ${compassWord(piece.x - world.fire.x, piece.z - world.fire.z)}`, x: piece.x, z: piece.z, age: 0, colour: '#ffe2a0', big: true });
  }
}
