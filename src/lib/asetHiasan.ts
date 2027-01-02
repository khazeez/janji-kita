import { temaDasar } from '@/theme/varian';
import { dariKunciAnimasi } from './animasi';
import { LATAR } from './latar';
import type { NamaAset } from './susunan';
import type { Tingkat } from './tingkat';

/** Hiasan yang bisa ditempel pengguna. Asal dan lisensinya di src/theme/kit/ASET.md */
export const KELOMPOK_ASET: { nama: string; isi: [NamaAset, string][] }[] = [
  { nama: 'Bunga dan daun', isi: [
    ['mawar-merah', 'Mawar merah'], ['kamelia', 'Kamelia'], ['magnolia', 'Magnolia'], ['narsis', 'Narsis'], ['kamboja', 'Kamboja'], ['marigold', 'Marigold kuning'],
    ['marigold-jingga', 'Marigold jingga'], ['sakura', 'Dahan sakura'], ['sakura-kuntum', 'Kuntum sakura'], ['dahan-persik', 'Dahan persik'], ['maple', 'Daun maple'], ['bambu', 'Bambu'],
    ['sulur-mughal', 'Sulur bunga'], ['kelapa', 'Pohon kelapa'],
  ] },
  { nama: 'Buket', isi: [
    ['buket-jawa', 'Buket melati'], ['buket-bali', 'Buket kamboja'], ['buket-hindu', 'Buket marigold'], ['buket-katolik', 'Buket putih'], ['buket-minang', 'Buket merah'], ['buket-lorong', 'Buket ungu'],
  ] },
  { nama: 'Pasangan', isi: [
    ['sejoli-gandeng', 'Bergandengan'], ['sejoli-jalan', 'Berjalan'], ['sejoli-berdiri', 'Berdiri'], ['sejoli-gaun', 'Bergaun'], ['cincin', 'Cincin'],
  ] },
  { nama: 'Hewan', isi: [
    ['kupu-biru', 'Kupu-kupu biru'], ['kupu-emas', 'Kupu-kupu emas'], ['merpati', 'Merpati'], ['merak', 'Merak'], ['merak-kipas', 'Merak mengembang'], ['layang-layang', 'Burung layang-layang'], ['beo', 'Beo'],
    ['bangau', 'Bangau'], ['koi', 'Koi'], ['penyu', 'Penyu'], ['gurita', 'Gurita'],
  ] },
  { nama: 'Kertas', isi: [
    ['burung-kertas', 'Burung kertas'], ['burung-kertas-merah', 'Burung kertas merah'], ['burung-lipat', 'Bangau lipat'], ['kupu-kertas', 'Kupu-kupu kertas'], ['perahu-kertas', 'Perahu kertas'],
    ['perahu-kertas-2', 'Perahu kertas kecil'], ['pesawat', 'Pesawat kertas'],
  ] },
  { nama: 'Benda', isi: [
    ['balon', 'Balon'], ['lampion', 'Lampion'], ['lentera', 'Lentera'], ['lampu-gantung', 'Lampu gantung'], ['kandelabra', 'Tempat lilin'], ['kipas', 'Kipas'], ['pena', 'Pena'], ['piringan', 'Piringan hitam'],
    ['kaset', 'Kaset'], ['mikrofon', 'Mikrofon'], ['peti', 'Peti harta'], ['gerigi', 'Roda gigi'],
  ] },
  { nama: 'Tempat', isi: [
    ['taman-taj', 'Taman Taj Mahal'], ['gapura', 'Gapura Bali'], ['rumah-gonjong', 'Rumah gonjong'], ['rumah-gonjong-2', 'Rumah gonjong besar'], ['torii', 'Torii'], ['pagoda', 'Pagoda'], ['kota', 'Gedung kota'],
  ] },
  { nama: 'Laut', isi: [
    ['kapal', 'Kapal layar'], ['perahu-hijau', 'Perahu hijau'], ['jangkar', 'Jangkar'], ['kompas', 'Kompas'], ['kemudi', 'Kemudi'], ['koral-merah', 'Koral merah'], ['koral-biru', 'Koral biru'],
  ] },
  { nama: 'Seru', isi: [
    ['roket', 'Roket'], ['saturnus', 'Saturnus'], ['ufo', 'UFO'], ['robot', 'Robot'], ['robot-kotak', 'Robot kotak'], ['robot-kuning', 'Robot kuning'], ['pahlawan', 'Pahlawan biru'], ['pahlawan-merah', 'Pahlawan merah'],
    ['katana', 'Katana'], ['shuriken', 'Shuriken'], ['kimono', 'Kimono'], ['badut', 'Ikan badut'],
  ] },
  { nama: 'Piksel', isi: [
    ['px-kamelia', 'Kamelia piksel'], ['px-kelapa', 'Kelapa piksel'], ['px-merpati', 'Merpati piksel'], ['px-balon', 'Balon piksel'], ['px-peti', 'Peti piksel'], ['px-sejoli-gandeng', 'Pasangan piksel'], ['px-ufo', 'UFO piksel'],
  ] },
];

/** Tingkat yang membuka sebuah aset. Yang tidak disebut di sini gratis, begitu juga semua bingkai, bentuk, dan huruf. */
const DI_TINGKAT: Partial<Record<Tingkat, string[]>> = {
  silver: [
    'mawar-merah', 'magnolia', 'kamboja', 'marigold', 'marigold-jingga', 'kupu-emas', 'layang-layang', 'beo', 'koi', 'penyu', 'gurita', 'lampion', 'lampu-gantung', 'kandelabra', 'kipas', 'peti', 'gerigi',
    'kapal', 'perahu-hijau', 'kompas', 'kemudi', 'koral-merah', 'koral-biru', 'latar:kayu', 'latar:batu', 'latar:tanah', 'latar:jacquard', 'latar:beludru',
  ],
  gold: [
    'buket-jawa', 'buket-bali', 'buket-hindu', 'buket-minang', 'buket-lorong', 'bangau', 'merak', 'merak-kipas', 'roket', 'saturnus', 'ufo', 'robot', 'robot-kotak', 'robot-kuning', 'pahlawan', 'pahlawan-merah',
    'katana', 'shuriken', 'kimono', 'badut', 'latar:danau', 'latar:lembah', 'latar:taj-pagi', 'latar:taj-senja', 'latar:taj-bulan',
  ],
  platinum: [
    'dahan-persik', 'sulur-mughal', 'taman-taj', 'gapura', 'rumah-gonjong', 'rumah-gonjong-2', 'torii', 'pagoda', 'kota',
    'px-kamelia', 'px-kelapa', 'px-merpati', 'px-balon', 'px-peti', 'px-sejoli-gandeng', 'px-ufo', 'latar:semen', 'latar:kawung', 'latar:sogan',
  ],
};
const TINGKAT_ASET = new Map(Object.entries(DI_TINGKAT).flatMap(([t, isi]) => isi.map((n) => [n, t as Tingkat] as const)));
/** Latar ditulis `latar:nama`, animasi `animasi:masuk-naik` */
export const tingkatAset = (n: string): Tingkat => dariKunciAnimasi(n)?.tingkat || TINGKAT_ASET.get(n) || 'bronze';

const COCOK: Record<string, NamaAset[]> = {
  Islami: ['taman-taj', 'dahan-persik', 'sulur-mughal', 'layang-layang', 'kupu-biru', 'sejoli-gaun'],
  Jawa: ['buket-jawa', 'merak', 'kupu-emas', 'sejoli-gandeng', 'cincin'],
  Bali: ['buket-bali', 'kamboja', 'gapura', 'kupu-emas', 'sejoli-gandeng'],
  Hindu: ['buket-hindu', 'marigold', 'marigold-jingga', 'merak-kipas', 'merak', 'sejoli-berdiri'],
  Katolik: ['buket-katolik', 'magnolia', 'narsis', 'merpati', 'sejoli-berdiri'],
  Minang: ['buket-minang', 'rumah-gonjong', 'rumah-gonjong-2', 'kupu-emas', 'sejoli-gaun'],
  Lorong: ['buket-lorong', 'kamelia', 'kupu-biru', 'sejoli-gaun'],
  Samudra: ['kapal', 'jangkar', 'kompas', 'penyu', 'gurita', 'koral-merah', 'koral-biru'],
  Shinobi: ['lampion', 'torii', 'katana', 'shuriken', 'sakura', 'koi', 'pagoda'],
  Gulungan: ['bangau', 'bambu', 'sakura', 'koi', 'kipas', 'maple'],
  Robotika: ['robot', 'robot-kotak', 'robot-kuning', 'gerigi', 'roket', 'saturnus'],
  Pahlawan: ['pahlawan', 'pahlawan-merah', 'kota', 'balon'],
  Origami: ['burung-kertas', 'burung-kertas-merah', 'burung-lipat', 'kupu-kertas', 'perahu-kertas', 'pesawat'],
  Petualangan: ['px-kelapa', 'px-merpati', 'px-balon', 'px-peti', 'px-kamelia', 'px-ufo'],
  Coretan: ['pena', 'pesawat', 'burung-kertas', 'balon'],
  Beludru: ['lampu-gantung', 'kandelabra', 'sejoli-berdiri', 'cincin'],
  Kinetik: ['piringan', 'mikrofon', 'kaset', 'balon'],
  Poster: ['piringan', 'mikrofon', 'kaset'],
  Glasses: ['cincin', 'sejoli-gandeng', 'merpati', 'kupu-biru'],
  Aurora: ['sejoli-jalan', 'cincin', 'merpati', 'saturnus'],
  Monokrom: ['sejoli-jalan', 'sejoli-gandeng', 'cincin', 'pena'],
  Manga: ['sakura', 'sakura-kuntum', 'torii', 'lampion'],
  'Pecel Lele': ['balon', 'mikrofon', 'kaset'],
};

const NAMA = new Map(KELOMPOK_ASET.flatMap((k) => k.isi));
export const namaAset = (n: string) => (n.startsWith('animasi:') ? `Animasi ${dariKunciAnimasi(n)?.nama}` : n.startsWith('latar:') ? `Latar ${LATAR[n.slice(6)]?.nama}` : NAMA.get(n as NamaAset) || 'Hiasan');
export const cocokTema = (tema?: string) => (COCOK[temaDasar(tema)] || ['cincin', 'sejoli-gandeng', 'kupu-biru', 'merpati']).map((n): [NamaAset, string] => [n, namaAset(n)]);
const HIASAN: [RegExp, string][] = [
  [/^semat/, 'Hiasan di foto'], [/^sisi-/, 'Bunga di tepi'], [/^panggung/, 'Satu rangkaian hiasan'], [/^px-/, 'Hiasan piksel'], [/^gambar/, 'Gambar'], [/^bola/, 'Bola warna'], [/^foto-latar/, 'Foto latar'],
];
/** Nama hiasan bawaan tema dari kuncinya, misalnya `h-kupu-biru_kanan_24` */
export function namaHiasan(kunci: string) {
  const inti = kunci.replace(/^h-/, '');
  const [depan] = inti.split('_');
  const tebak = NAMA.get(depan as NamaAset) || HIASAN.find(([pola]) => pola.test(inti))?.[1];
  if (tebak) return tebak;
  const kata = inti.replace(/[_-]+/g, ' ').replace(/ css$/, '');
  return kata.charAt(0).toUpperCase() + kata.slice(1);
}
/** Siluet satu warna, jadi warnanya bisa diganti */
export const bisaDiwarnai = (n: string) => n.startsWith('sejoli-');
