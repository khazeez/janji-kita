import { DOKUMEN_KOSONG, type Dokumen } from '../dokumen';
import { munculBergantian } from '../studio';
import { kertasPagi } from './kertasPagi';
import { tamanSore } from './tamanSore';

const TEMPLAT: Record<string, Dokumen> = Object.fromEntries(
  Object.entries({ 'Kertas Pagi': kertasPagi, 'Taman Sore': tamanSore }).map(([nama, d]) => [nama, { ...d, bagian: d.bagian.map(munculBergantian) }])
);
/** Contoh di katalog, lengkap dengan foto contohnya */
export const templat = (nama: string): Dokumen => TEMPLAT[nama] || DOKUMEN_KOSONG;
/** Untuk desain baru: bingkainya kosong, supaya foto orang lain tidak ikut terbit */
export const templatBaru = (nama: string): Dokumen => ({
  versi: 1, bagian: templat(nama).bagian.map((b) => ({ ...b, elemen: b.elemen.map((e) => (e.jenis === 'bingkai' ? { ...e, foto: undefined } : e)) })),
});
