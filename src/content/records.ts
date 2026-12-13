/**
 * The records on the shelf next to the gramophone (Bartın, wall 1).
 *
 * Songs live in public/musics/, sleeve pictures in public/musics/covers/.
 * To add or change a record: put the files there and edit this list.
 * A record whose song file is missing still sits on the shelf; putting it on
 * says "This record has no song yet".
 */
export interface RecordDef {
  id: string;
  artist: string;
  title: string;
  /** Path under public/ (spaces are fine). */
  song: string;
  cover: string;
  /** Colour of the paper label's ring around the picture. */
  label: string;
}

export const RECORDS: RecordDef[] = [
  {
    id: 'tame-impala',
    artist: 'Tame Impala',
    title: 'Loser',
    song: 'musics/Tame Impala - Loser.mp3',
    cover: 'musics/covers/tame-impala.jpg',
    label: '#e9e4d8',
  },
  {
    id: 'the-strokes',
    artist: 'The Strokes',
    title: 'Is This It',
    song: 'musics/The Strokes - Is This It.mp3',
    cover: 'musics/covers/the-strokes.webp',
    label: '#f2f0ec',
  },
  {
    id: 'pilli-bebek',
    artist: 'Pilli Bebek',
    title: 'Bak',
    song: 'musics/Pilli Bebek - Bak.mp3',
    cover: 'musics/covers/pilli-bebek.jpg',
    label: '#c3d35a',
  },
  {
    id: 'john-mayer',
    artist: 'John Mayer',
    title: 'Where the Light Is',
    // No song file yet: add one with this name to make the record play.
    song: 'musics/John Mayer - Where the Light Is.mp3',
    cover: 'musics/covers/john-mayer.avif',
    label: '#d9b25a',
  },
];
