import type { BagianKanvas, ElAset, ElBentuk, ElBingkai, ElFungsi, ElTeks, Elemen, Fungsi, LatarBagian } from '../dokumen';

let n = 0;
/** Id tetap sama di server dan browser karena urutan pembuatannya sama */
const dasar = (awalan: string, x: number, y: number, l: number, t: number) => ({ id: `${awalan}${++n}`, x, y, l, t });

export const penulis = (awalan: string, gaya: Pick<ElTeks, 'huruf' | 'warna'>, blok: Pick<ElFungsi, 'huruf' | 'warna' | 'aksen'>) => ({
  teks: (isi: string, y: number, ukuran: number, lain: Partial<ElTeks> = {}): ElTeks => ({ ...dasar(awalan, lain.x ?? 10, y, lain.l ?? 80, ukuran * 1.3), jenis: 'teks', isi, ukuran, rata: 'tengah', ...gaya, ...lain }),
  bingkai: (bentuk: ElBingkai['bentuk'], x: number, y: number, l: number, t: number, lain: Partial<ElBingkai> = {}): ElBingkai => ({ ...dasar(awalan, x, y, l, t), jenis: 'bingkai', bentuk, warna: '#dfe3d6', ...lain }),
  bentuk: (bentuk: ElBentuk['bentuk'], x: number, y: number, l: number, t: number, lain: Partial<ElBentuk> = {}): ElBentuk => ({ ...dasar(awalan, x, y, l, t), jenis: 'bentuk', bentuk, ...lain }),
  aset: (aset: ElAset['aset'], x: number, y: number, l: number, t: number, lain: Partial<ElAset> = {}): ElAset => ({ ...dasar(awalan, x, y, l, t), jenis: 'aset', aset, ...lain }),
  blok: (fungsi: Fungsi, y: number, t: number, lain: Partial<ElFungsi> = {}): ElFungsi => ({ ...dasar(awalan, lain.x ?? 10, y, lain.l ?? 80, t), jenis: 'fungsi', fungsi, ukuran: 3.9, ...blok, ...lain }),
  bagian: (nama: string, tinggi: number, latar: LatarBagian, elemen: Elemen[], lain: Partial<BagianKanvas> = {}): BagianKanvas => ({ id: `${awalan}b${++n}`, nama, tinggi, latar, elemen, ...lain }),
});
