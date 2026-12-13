import * as THREE from 'three';
import { WALL_ROT } from '../scene/layout';
import { along, slot, wallOf, wallPoint, type WallId } from '../scene/fixtures';
import { ensureFonts } from './paper';
import { createFramedPhoto } from './framed-photo';
import { createChordSheets } from './chord-sheets';
import { createIdCards } from './id-cards';
import { createLogbook } from './logbook';
import { createNameTag, createTimecards } from './timecards';
import { createContactSheet, createPrints } from './prints';
import { createEuropeMap } from './europe-map';
import { createTickets } from './tickets';
import { createCodeScreen, type CodeScreen } from './code-screen';

/** Slots now drawn as real paper objects (placeholders skip these). */
export const PAPER_SLOTS = [
  'blacksea-photo',
  'mountains-photo',
  'chord-sheets',
  'student-id',
  'logbook',
  'timecards',
  'prints',
  'europe-map',
  'tickets',
];

export interface PaperObjects {
  group: THREE.Group;
  /** Root object per slot id, for zoom and picking. */
  bySlot: Map<string, THREE.Object3D>;
  codeScreen: CodeScreen;
  ready: Promise<void>;
}

function onWall(obj: THREE.Object3D, wall: WallId, u: number, y: number, n = 0): THREE.Object3D {
  obj.position.copy(wallPoint(wall, u, y, n));
  obj.rotation.y = WALL_ROT[wall];
  return obj;
}

/** Put an object on a slot's wall at the slot's centre (on the wall surface). */
function atSlot(obj: THREE.Object3D, id: string, du = 0, dy = 0, n = 0): THREE.Object3D {
  const s = slot(id);
  return onWall(obj, wallOf(id), along(id) + du, s.pos[1] + dy, n);
}

export function createPaperObjects(shelfTop: Record<string, number>): PaperObjects {
  const group = new THREE.Group();
  group.name = 'paper-objects';
  const bySlot = new Map<string, THREE.Object3D>();
  const add = (id: string, o: THREE.Object3D) => {
    o.userData.slot = id;
    group.add(o);
    bySlot.set(id, o);
  };
  const codeScreen = createCodeScreen();

  const ready = ensureFonts().then(async () => {
    const [blacksea, mountains, chords, ids, logbook, timecards, prints, map, tickets, contact] = await Promise.all([
      createFramedPhoto('blacksea', { w: 0.62, h: 0.47, style: 'oak', mat: 0.055 }),
      createFramedPhoto('white-mountains', { w: 0.6, h: 0.42, style: 'black', mat: 0.045 }),
      createChordSheets(),
      createIdCards(),
      createLogbook(),
      createTimecards(),
      createPrints(slot('prints').size[0]),
      createEuropeMap(),
      createTickets(),
      createContactSheet(),
    ]);
    add('blacksea-photo', atSlot(blacksea, 'blacksea-photo'));
    add('mountains-photo', atSlot(mountains, 'mountains-photo'));
    add('chord-sheets', atSlot(chords, 'chord-sheets'));
    add('student-id', atSlot(ids, 'student-id'));
    add('timecards', atSlot(timecards, 'timecards'));
    add('prints', atSlot(prints, 'prints'));
    add('europe-map', atSlot(map, 'europe-map'));

    // Logbook lies open on the sky shelf, turned a little.
    onWall(logbook, wallOf('logbook'), along('logbook') - 0.04, shelfTop.logbook, 0.13);
    logbook.rotation.y += 0.12;
    add('logbook', logbook);

    // Tickets lean on the shelf under the map.
    onWall(tickets, wallOf('tickets'), along('tickets'), shelfTop.tickets, 0);
    add('tickets', tickets);

    // Contact sheet lies next to the camera on its shelf.
    onWall(contact, wallOf('xs10'), along('xs10') - 0.33, shelfTop.xs10, 0.12);
    contact.rotation.y += -0.1;
    group.add(contact);
    bySlot.set('contact-sheet', contact);

    // Name tag hangs on its nail until the apron arrives (phase 4).
    const tag = createNameTag();
    atSlot(tag, 'name-tag', 0, 0.36, 0.006);
    tag.rotation.z = 0.04;
    group.add(tag);
    bySlot.set('name-tag-badge', tag);
  });

  return { group, bySlot, codeScreen, ready };
}
