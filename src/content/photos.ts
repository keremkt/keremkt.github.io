/**
 * Photo manifest. Every photo in the room is listed here.
 * To use your own photo: replace the file at `src` (same name, roughly the
 * same aspect ratio — it is cropped to fit like CSS object-fit: cover) and
 * set `placeholder: false`. Nothing else needs to change.
 */
export interface PhotoSlot {
  src: string;
  alt: { en: string; tr: string };
  /** true = temporary stock photo, to be replaced by Kerem's own. */
  placeholder: boolean;
  source: string;
  author: string;
  license: string;
}

export const PHOTOS = {
  'blacksea': {
    src: 'photos/intro/blacksea.jpg',
    alt: { en: "Black Sea coast at Amasra, Bartın", tr: "Bartın, Amasra’da Karadeniz kıyısı" },
    placeholder: true,
    source: "https://commons.wikimedia.org/wiki/File:Visit_Amasra_Bart%C4%B1n_Turkey.jpg",
    author: "Rleneromero",
    license: "CC0",
  },
  'white-mountains': {
    src: 'photos/lincoln/white-mountains.jpg',
    alt: { en: "Autumn in the White Mountains, New Hampshire", tr: "New Hampshire’da, White Mountains’te sonbahar" },
    placeholder: true,
    source: "https://stocksnap.io/photo/autumn-mountain-K2RBHXARTC",
    author: "JJ Skys the Limit",
    license: "CC0 1.0",
  },
  'wedding-1': {
    src: 'photos/camera/wedding-1.jpg',
    alt: { en: "The couple at sunset, from the wedding I photographed", tr: "Fotoğrafladığım düğünden, gün batımında çift" },
    placeholder: true,
    source: "https://stocksnap.io/photo/maldives-sunset-42CCSLBXA7",
    author: "Ibrahim Asad",
    license: "CC0 1.0",
  },
  'wedding-2': {
    src: 'photos/camera/wedding-2.jpg',
    alt: { en: "The bridal bouquet", tr: "Gelin buketi" },
    placeholder: true,
    source: "https://stocksnap.io/photo/bouquet-flower-84Y7IHKAF1",
    author: "Goran Vrakela",
    license: "CC0 1.0",
  },
  'wedding-3': {
    src: 'photos/camera/wedding-3.jpg',
    alt: { en: "Wedding rings", tr: "Alyanslar" },
    placeholder: true,
    source: "https://stocksnap.io/photo/wedding-ring-Z301VLPWCA",
    author: "Goran Vrakela",
    license: "CC0 1.0",
  },
  'travel-1': {
    src: 'photos/camera/travel-1.jpg',
    alt: { en: "An old train on the way", tr: "Yolda eski bir tren" },
    placeholder: true,
    source: "https://stocksnap.io/photo/train-tracks-46BADF516C",
    author: "Leeroy",
    license: "CC0 1.0",
  },
  'travel-2': {
    src: 'photos/camera/travel-2.jpg',
    alt: { en: "A train station in Europe", tr: "Avrupa’da bir tren istasyonu" },
    placeholder: true,
    source: "https://stocksnap.io/photo/train-station-A618B01675",
    author: "Leeroy",
    license: "CC0 1.0",
  },
  'munster': {
    src: 'photos/munster/munster.jpg',
    alt: { en: "Prinzipalmarkt and St. Lamberti, Münster", tr: "Münster’de Prinzipalmarkt ve St. Lamberti" },
    placeholder: true,
    source: "https://commons.wikimedia.org/w/index.php?curid=167738782",
    author: "Mitumial",
    license: "CC0 1.0",
  },
  'paris': {
    src: 'photos/munster/paris.jpg',
    alt: { en: "Paris at night", tr: "Gece Paris" },
    placeholder: true,
    source: "https://stocksnap.io/photo/paris-aerial-WMH53WWA3J",
    author: "Joe deSousa",
    license: "CC0 1.0",
  },
  'dubrovnik': {
    src: 'photos/munster/dubrovnik.jpg',
    alt: { en: "Dubrovnik's old town and walls from the sea", tr: "Denizden Dubrovnik’in eski şehri ve surları" },
    placeholder: true,
    source: "https://commons.wikimedia.org/wiki/File:Dubrovnik-Sea.jpg",
    author: "fjaka",
    license: "CC0 1.0",
  },
  'bari': {
    src: 'photos/munster/bari.jpg',
    alt: { en: "The seafront in Bari", tr: "Bari’de sahil" },
    placeholder: true,
    source: "https://commons.wikimedia.org/w/index.php?curid=53444679",
    author: "MDT95",
    license: "CC0 1.0",
  },
  'rome': {
    src: 'photos/munster/rome.jpg',
    alt: { en: "The Colosseum, Rome", tr: "Roma’da Kolezyum" },
    placeholder: true,
    source: "https://stocksnap.io/photo/architecture-building-PMPZ3QCY0U",
    author: "Jace Grandinetti",
    license: "CC0 1.0",
  },
  'naples': {
    src: 'photos/munster/naples.jpg',
    alt: { en: "Naples harbour and Vesuvius", tr: "Napoli limanı ve Vezüv" },
    placeholder: true,
    source: "https://commons.wikimedia.org/wiki/File:Naples_Vesuvius.JPG",
    author: "Pizzaemandolino",
    license: "CC0",
  },
  'barcelona': {
    src: 'photos/munster/barcelona.jpg',
    alt: { en: "Barcelona’s seafront", tr: "Barselona sahili" },
    placeholder: true,
    source: "https://stocksnap.io/photo/barcelona-spain-F04956C7DE",
    author: "Daria Nepriakhina",
    license: "CC0 1.0",
  },
  'san-vicente': {
    src: 'photos/munster/san-vicente.jpg',
    alt: { en: "San Vicente de la Barquera", tr: "San Vicente de la Barquera" },
    placeholder: true,
    source: "https://commons.wikimedia.org/wiki/File:San_Vicente_de_la_Barquera_01.jpg",
    author: "Zarateman",
    license: "CC0",
  },
} satisfies Record<string, PhotoSlot>;

export type PhotoId = keyof typeof PHOTOS;
