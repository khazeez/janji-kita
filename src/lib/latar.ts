/** Latar bawaan yang bisa dipilih untuk tiap bagian. Asal dan lisensinya di src/theme/kit/ASET.md dan src/theme/jawa/ASET.md */
interface LatarBawaan {
  nama: string;
  src: string;
  /** Lebar ubin dalam piksel; kosong = satu gambar memenuhi bagian */
  ubin?: number;
}
const aset = (n: string) => `/images/aset/tekstur-${n}.webp`;
const jawa = (n: string) => `/images/jawa/${n}.webp`;

export const LATAR: Record<string, LatarBawaan> = {
  awan: { nama: 'Awan', src: aset('awan') },
  danau: { nama: 'Danau', src: aset('danau') },
  lembah: { nama: 'Lembah', src: aset('lembah') },
  'taj-pagi': { nama: 'Taj Mahal pagi', src: aset('taj-pagi') },
  'taj-senja': { nama: 'Taj Mahal senja', src: aset('taj-senja') },
  'taj-bulan': { nama: 'Taj Mahal malam', src: aset('taj-bulan') },
  linen: { nama: 'Linen', src: aset('linen'), ubin: 240 },
  goni: { nama: 'Goni', src: aset('goni'), ubin: 240 },
  kanvas: { nama: 'Kanvas', src: aset('kanvas'), ubin: 240 },
  jacquard: { nama: 'Jacquard', src: aset('jacquard'), ubin: 240 },
  beludru: { nama: 'Beludru', src: aset('beludru'), ubin: 240 },
  buku: { nama: 'Kertas', src: aset('buku'), ubin: 240 },
  kayu: { nama: 'Kayu', src: aset('kayu'), ubin: 240 },
  batu: { nama: 'Batu', src: aset('batu'), ubin: 260 },
  tanah: { nama: 'Tanah', src: aset('tanah'), ubin: 260 },
  semen: { nama: 'Batik semen', src: jawa('batik-semen'), ubin: 280 },
  kawung: { nama: 'Batik kawung', src: jawa('batik-kawung'), ubin: 120 },
  sogan: { nama: 'Batik sogan', src: jawa('batik-sogan'), ubin: 220 },
};
export const alamatLatar = (g: string) => LATAR[g]?.src || g;
