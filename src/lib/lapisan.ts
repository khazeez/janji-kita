import { NAMA_FUNGSI, NAMA_ISIAN, namaBentuk, type Dokumen, type Elemen } from './dokumen';
import { namaAset } from './asetHiasan';

/** Nama di panel Lapisan. Yang belum diberi nama memakai jenisnya dan nomor urut. */
export function namaLapisan(e: Elemen, semua: Elemen[]): string {
  if (e.nama) return e.nama;
  if (e.jenis === 'teks') return e.isian ? NAMA_ISIAN[e.isian] : e.isi.replace(/\s+/g, ' ').trim().slice(0, 40) || 'Tulisan';
  if (e.jenis === 'aset') return namaAset(e.aset);
  if (e.jenis === 'fungsi') return NAMA_FUNGSI[e.fungsi];
  const nomor = semua.filter((x) => x.jenis === e.jenis && !x.nama).indexOf(e) + 1;
  if (e.jenis === 'bingkai') return `Bingkai foto ${nomor}`;
  if (e.jenis === 'gambar') return `Foto ${nomor}`;
  return `${namaBentuk(e.bentuk)} ${nomor}`;
}

/** Warna yang paling sering dipakai di desain ini */
export function warnaDesain(d: Dokumen, paling = 10): string[] {
  const hitung = new Map<string, number>();
  const catat = (w?: string) => { if (w) hitung.set(w, (hitung.get(w) || 0) + 1); };
  for (const b of d.bagian) {
    catat(b.latar.warna);
    catat(b.latar.warna2);
    for (const e of b.elemen) {
      if ('warna' in e) catat(e.warna);
      if ('garis' in e) catat(e.garis);
      if ('aksen' in e) catat(e.aksen);
    }
  }
  return [...hitung].sort((a, b) => b[1] - a[1]).slice(0, paling).map(([w]) => w);
}
