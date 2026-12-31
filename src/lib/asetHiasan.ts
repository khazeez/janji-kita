import type { NamaAset } from './susunan';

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
export const namaAset = (n: string) => NAMA.get(n as NamaAset) || 'Hiasan';
export const cocokTema = (tema?: string) => (COCOK[tema || ''] || ['cincin', 'sejoli-gandeng', 'kupu-biru', 'merpati']).map((n): [NamaAset, string] => [n, namaAset(n)]);
/** Siluet satu warna, jadi warnanya bisa diganti */
export const bisaDiwarnai = (n: string) => n.startsWith('sejoli-');
