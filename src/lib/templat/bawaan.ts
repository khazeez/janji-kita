export const kodeTemplat = (nama: string) => nama.toLowerCase().replace(/ /g, '-');

/** Hiasan dan animasi di atas tingkat templatenya yang memang sudah ada di template itu. Ditulis oleh scripts/templat. */
export const BAWAAN_TEMPLAT: Record<string, readonly string[]> = {
  bali: ['animasi:buka-pintu', 'gapura'],
  beludru: ['animasi:buka-tirai'],
};
