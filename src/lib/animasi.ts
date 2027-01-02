// Animasi yang bisa dipilih pengguna di studio dan di kanvas tema, beserta tingkatnya. Geraknya ada di src/kanvas/animasi.css (`kv-…`).
// Kunci JSON harus huruf kecil semua, sama seperti dokumen kanvas.
import type { Tingkat } from './tingkat';

interface Jenis { nama: string; tingkat: Tingkat; irama?: string; detik?: number }
const LENTUR = 'cubic-bezier(.3, 1.6, .5, 1)';

/** Sekali, saat elemennya pertama terlihat */
export const MASUK = {
  muncul: { nama: 'Muncul', tingkat: 'bronze' },
  naik: { nama: 'Naik', tingkat: 'bronze' },
  turun: { nama: 'Turun', tingkat: 'bronze' },
  kiri: { nama: 'Dari kiri', tingkat: 'silver' },
  kanan: { nama: 'Dari kanan', tingkat: 'silver' },
  membesar: { nama: 'Membesar', tingkat: 'silver' },
  pantul: { nama: 'Memantul', tingkat: 'gold', irama: LENTUR },
  gulung: { nama: 'Berputar masuk', tingkat: 'gold' },
  sapu: { nama: 'Tersingkap', tingkat: 'gold', irama: 'cubic-bezier(.65, 0, .2, 1)' },
  balik: { nama: 'Membalik', tingkat: 'platinum' },
  cap: { nama: 'Dicap', tingkat: 'platinum', irama: LENTUR },
  kata: { nama: 'Kata demi kata', tingkat: 'platinum' },
} satisfies Record<string, Jenis>;
/** Berulang selama elemennya terlihat; `detik`: lama satu putaran */
export const GERAK = {
  apung: { nama: 'Melayang', tingkat: 'bronze', detik: 5 },
  ayun: { nama: 'Berayun', tingkat: 'silver', detik: 5 },
  denyut: { nama: 'Berdenyut', tingkat: 'silver', detik: 2.4 },
  putar: { nama: 'Berputar', tingkat: 'gold', detik: 16, irama: 'linear' },
  goyang: { nama: 'Bergoyang', tingkat: 'gold', detik: 3.5 },
  kelip: { nama: 'Berkelip', tingkat: 'gold', detik: 3 },
  hanyut: { nama: 'Hanyut', tingkat: 'platinum', detik: 11 },
  kepak: { nama: 'Mengepak', tingkat: 'platinum', detik: 1.6 },
} satisfies Record<string, Jenis>;
/** Cara pembuka undangan menghilang; `detik`: lamanya */
export const BUKA = {
  naik: { nama: 'Naik', tingkat: 'bronze', detik: 0.7 },
  pudar: { nama: 'Memudar', tingkat: 'bronze', detik: 0.8 },
  geser: { nama: 'Bergeser', tingkat: 'silver', detik: 0.9 },
  lingkar: { nama: 'Lingkaran', tingkat: 'gold', detik: 1 },
  lipat: { nama: 'Terlipat', tingkat: 'gold', detik: 1.1 },
  pintu: { nama: 'Pintu', tingkat: 'platinum', detik: 1.3 },
  tirai: { nama: 'Tirai', tingkat: 'platinum', detik: 1.9 },
} satisfies Record<string, Jenis>;

export type Masuk = keyof typeof MASUK;
export type GerakTerus = keyof typeof GERAK;
export type CaraBuka = keyof typeof BUKA;
const SEMUA = { masuk: MASUK, gerak: GERAK, buka: BUKA } as const;
export type KelompokAnimasi = keyof typeof SEMUA;
export const JUMLAH_ANIMASI = Object.values(SEMUA).reduce((n, k) => n + Object.keys(k).length, 0);

export interface Animasi {
  masuk?: Masuk;
  /** Detik, lama satu kali muncul */
  lama?: number;
  /** Detik, menunggu sebelum muncul */
  jeda?: number;
  gerak?: GerakTerus;
  /** 1 = kecepatan biasa */
  laju?: number;
}
export const LAMA = 0.9;

export const jenisAnimasi = (k: KelompokAnimasi, id: string) => (SEMUA[k] as Record<string, Jenis>)[id];
export const daftarAnimasi = (k: KelompokAnimasi) => Object.entries(SEMUA[k] as Record<string, Jenis>);
/** Nama di daftar aset, dipakai untuk memeriksa tingkat: `animasi:masuk-naik` */
export const kunciAnimasi = (k: KelompokAnimasi, id: string) => `animasi:${k}-${id}`;
export function dariKunciAnimasi(kunci: string): Jenis | undefined {
  const [k, id] = kunci.slice(8).split('-');
  return kunci.startsWith('animasi:') && Object.hasOwn(SEMUA, k) && Object.hasOwn(SEMUA[k as KelompokAnimasi], id) ? jenisAnimasi(k as KelompokAnimasi, id) : undefined;
}
export const animasiDipakai = (a: Animasi) => [...(a.masuk ? [kunciAnimasi('masuk', a.masuk)] : []), ...(a.gerak ? [kunciAnimasi('gerak', a.gerak)] : [])];

const angka = (v: unknown, min: number, maks: number, awal: number) => {
  const n = Math.round(Math.min(Math.max(typeof v === 'number' && Number.isFinite(v) ? v : awal, min), maks) * 100) / 100;
  return n === awal ? undefined : n;
};
const salah = <T extends object>(isi: T, v: unknown) => (typeof v === 'string' && Object.hasOwn(isi, v) ? (v as keyof T) : undefined);
export const bacaBuka = (v: unknown) => salah(BUKA, v);
/** `teks`: animasi per kata hanya untuk tulisan */
export function bacaAnimasi(e: Record<string, unknown>, teks: boolean): Animasi {
  const m = salah(MASUK, e.masuk);
  const masuk = m === 'kata' && !teks ? undefined : m;
  const gerak = salah(GERAK, e.gerak);
  return {
    masuk, lama: masuk && angka(e.lama, 0.2, 4, LAMA), jeda: masuk && angka(e.jeda, 0, 6, 0),
    gerak, laju: gerak && angka(e.laju, 0.25, 3, 1),
  };
}
/** Melepas animasi yang belum terbuka untuk akun ini */
export const lepasAnimasi = (a: Animasi, boleh: (t: Tingkat) => boolean): Animasi => ({
  ...(a.masuk && !boleh(MASUK[a.masuk].tingkat) && { masuk: undefined, lama: undefined, jeda: undefined }), ...(a.gerak && !boleh(GERAK[a.gerak].tingkat) && { gerak: undefined, laju: undefined }),
});
