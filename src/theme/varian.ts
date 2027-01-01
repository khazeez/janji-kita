import type { AturanIsi } from './kit/Isi';

/** Versi lain dari tema yang sudah ada: kode dan hiasannya sama, warna dan susunannya berbeda. Warnanya dibuat scripts/varian.mjs. */
export const VARIAN: Record<string, { dasar: string; kode: string } & AturanIsi> = {
  'Coretan Kapur': { dasar: 'Coretan', kode: 'kapur', masuk: 'jatuh', judul: 'sapu', gaya: { people: 'hadap', story: 'garis', gallery: 'tangga', events: 'jam', count: 'lingkar' } },
  'Beludru Zamrud': { dasar: 'Beludru', kode: 'zamrud', masuk: 'pudar', judul: 'naik', gaya: { people: 'hadap', story: 'kelok', gallery: 'rapat', events: 'angka', calendar: 'pekan', count: 'lingkar' } },
  'Aurora Malam': { dasar: 'Aurora', kode: 'malam', masuk: 'zoom', judul: 'rapat', gaya: { people: 'penuh', story: 'garis', gallery: 'film', events: 'tumpuk', calendar: 'pekan', count: 'besar' } },
  'Poster Merah': {
    dasar: 'Poster', kode: 'merah', masuk: 'jatuh', judul: 'cap', order: ['open', 'photo', 'count', 'people', 'events', 'calendar', 'story', 'gallery', 'gift', 'rsvp', 'closing'],
    gaya: { photo: 'penuh', people: 'seling', story: 'garis', gallery: 'film', events: 'jam', calendar: 'pekan', count: 'besar' },
  },
  'Origami Malam': { dasar: 'Origami', kode: 'malam', masuk: 'balik', judul: 'naik', gaya: { people: 'silang', story: 'tumpuk', gallery: 'sampul', events: 'angka', calendar: 'pekan', count: 'besar' } },
  'Islami Zamrud': {
    dasar: 'Islami', kode: 'zamrud', masuk: 'buka', judul: 'naik', order: ['open', 'quote', 'people', 'photo', 'events', 'calendar', 'count', 'story', 'gallery', 'gift', 'rsvp', 'closing'],
    gaya: { people: 'seling', story: 'garis', gallery: 'tangga', events: 'jam', calendar: 'sobek', count: 'besar' },
  },
  'Katolik Putih': { dasar: 'Katolik', kode: 'putih', masuk: 'naik', judul: 'rapat', gaya: { people: 'hadap', story: 'kelok', gallery: 'tangga', events: 'jam', calendar: 'pekan', count: 'lingkar' } },
  'Bali Senja': { dasar: 'Bali', kode: 'senja', masuk: 'samping', judul: 'sapu', gaya: { people: 'hadap', story: 'kelok', gallery: 'sampul', events: 'angka', calendar: 'pekan', count: 'besar' } },
  'Jawa Gadung': { dasar: 'Jawa', kode: 'gadung', judul: 'rapat', gaya: { people: 'hadap', story: 'kelok', gallery: 'tangga', events: 'jam', calendar: 'pekan' } },
  'Gulungan Indigo': { dasar: 'Gulungan', kode: 'indigo', masuk: 'buka', judul: 'sapu', gaya: { people: 'seling', story: 'garis', gallery: 'sampul', events: 'angka', calendar: 'pekan', count: 'lingkar' } },
  'Shinobi Fajar': { dasar: 'Shinobi', kode: 'fajar', masuk: 'putar', judul: 'cap', gaya: { people: 'hadap', story: 'kartu', gallery: 'kipas', events: 'jam', calendar: 'sobek', count: 'besar' } },
  'Glasses Putih': { dasar: 'Glasses', kode: 'putih', masuk: 'naik', judul: 'naik', gaya: { people: 'silang', story: 'nomor', gallery: 'rapat', events: 'angka', calendar: 'sobek', count: 'lingkar' } },
  'Minang Hitam': { dasar: 'Minang', kode: 'hitam', masuk: 'zoom', judul: 'sapu', gaya: { people: 'hadap', story: 'garis', gallery: 'sampul', events: 'jam', calendar: 'sobek', count: 'lingkar' } },
  'Hindu Merak': { dasar: 'Hindu', kode: 'merak', masuk: 'naik', judul: 'rapat', gaya: { people: 'silang', story: 'nomor', gallery: 'sampul', events: 'angka', calendar: 'sobek', count: 'besar' } },
  'Petualangan Senja': { dasar: 'Petualangan', kode: 'senja', masuk: 'zoom', judul: 'cap', gaya: { people: 'hadap', story: 'tumpuk', gallery: 'rapat', events: 'angka', calendar: 'pekan', count: 'besar' } },
};

/** Nama tema asalnya; tema biasa mengembalikan namanya sendiri */
export const temaDasar = (nama = '') => VARIAN[nama]?.dasar || nama;
