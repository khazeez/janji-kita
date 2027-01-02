import type { BagianKanvas, Elemen } from '@/lib/dokumen';

const lebih = (f: Elemen, tinggi: Record<string, number>) => {
  if (f.jenis !== 'fungsi' || f.sembunyi || tinggi[f.id] === undefined) return 0;
  const selisih = tinggi[f.id] - f.t;
  return f.lentur ? selisih : Math.max(0, selisih);
};
/** Blok berfungsi bisa lebih tinggi dari ruangnya, misalnya acaranya bertambah. Elemen di bawahnya ikut turun supaya tidak bertumpuk. */
export const geserTurun = (e: Elemen, semua: Elemen[], tinggi: Record<string, number>) => semua.reduce((n, f) => (f.id !== e.id && f.y + f.t <= e.y + 0.5 ? n + lebih(f, tinggi) : n), 0);
export const tambahanTinggi = (b: Pick<BagianKanvas, 'elemen'>, tinggi: Record<string, number>) => b.elemen.reduce((n, f) => n + lebih(f, tinggi), 0);
