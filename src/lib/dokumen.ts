// Desain kanvas bebas: bagian berisi elemen yang letaknya bebas. Semua ukuran dalam persen lebar halaman, jadi hasilnya sama di semua HP.
// Kunci JSON harus huruf kecil semua: `transformKeys` mengubah kunci lain saat dibaca dari database.
import { UKURAN } from '@/theme/kit/ukuran';
import { animasiDipakai, bacaAnimasi, bacaBuka, kunciAnimasi, type Animasi, type CaraBuka } from './animasi';
import { kunciFoto } from './foto';
import { LATAR } from './latar';
import { HURUF, RATA, type Huruf, type NamaAset, type Rata } from './susunan';

export const BENTUK = ['kotak', 'bulat', 'lengkung', 'polaroid', 'hati', 'gumpal', 'bunga', 'segienam', 'ketupat', 'bintang', 'segitiga', 'garis'] as const;
export type Bentuk = (typeof BENTUK)[number];
export const FUNGSI = ['buka', 'tamu', 'hitung', 'acara', 'bulan', 'kalender', 'galeri', 'cerita', 'hadiah', 'rsvp'] as const;
export type Fungsi = (typeof FUNGSI)[number];
/** Tulisan yang mengikuti data acara */
export const ISIAN = ['nama', 'nama1', 'nama2', 'lengkap1', 'lengkap2', 'ortu1', 'ortu2', 'ig1', 'ig2', 'tanggal', 'angkahari', 'angkabulan', 'jam', 'tempat', 'alamat'] as const;
export type Isian = (typeof ISIAN)[number];

/** Tampilan lain untuk sebuah blok; kosong berarti tampilan biasa */
export const GAYA_BLOK: Partial<Record<Fungsi, Record<string, string>>> = {
  hitung: { besar: 'Hari besar', kotak: 'Kotak', lingkar: 'Lingkaran' },
  acara: { jam: 'Jam besar', tanggal: 'Tanggal besar' },
  bulan: { sobek: 'Kalender sobek' },
  galeri: { geser: 'Digeser', tumpuk: 'Bertumpuk', tempel: 'Ditempel', bulat: 'Bulat' },
  cerita: { garis: 'Garis waktu', nomor: 'Bernomor' },
};

/** Foto yang mengikuti data acara selama bingkainya belum diisi sendiri */
export const ISIAN_FOTO = ['foto1', 'foto2', 'utama'] as const;
export type IsianFoto = (typeof ISIAN_FOTO)[number];

export interface Foto {
  src: string;
  /** Titik fokus, persen */
  x: number;
  y: number;
  /** 1 = pas memenuhi bingkai */
  zoom: number;
  putar?: 90 | 180 | 270;
  balikx?: boolean;
  baliky?: boolean;
  /** Seluruh foto terlihat, sisanya kosong */
  utuh?: boolean;
}
export interface Dasar extends Animasi {
  id: string;
  /** Nama di daftar lapisan */
  nama?: string;
  x: number;
  y: number;
  l: number;
  t: number;
  putar?: number;
  pudar?: number;
  kunci?: boolean;
  sembunyi?: boolean;
  grup?: string;
}
export interface ElTeks extends Dasar {
  jenis: 'teks'; isi: string; isian?: Isian; huruf: Huruf; ukuran: number; tebal?: number; miring?: boolean; rata: Rata; jarak?: number; renggang?: number;
  warna: string; latar?: string; besar?: boolean; bayang?: boolean;
  /** Garis di tepi hurufnya; `hampa` berarti tengahnya kosong */
  garis?: string; tebalgaris?: number; hampa?: boolean;
  /** Ditulis di depan data acaranya, misalnya "Putra dari" */
  awalan?: string;
}
export interface ElBingkai extends Dasar { jenis: 'bingkai'; bentuk: Bentuk; radius?: number; warna: string; garis?: string; tebalgaris?: number; bayang?: boolean; foto?: Foto; isian?: IsianFoto; mono?: boolean }
export interface ElGambar extends Dasar { jenis: 'gambar'; foto: Foto; bayang?: boolean; mono?: boolean }
export interface ElBentuk extends Dasar { jenis: 'bentuk'; bentuk: Bentuk; radius?: number; warna?: string; garis?: string; tebalgaris?: number }
export interface ElAset extends Dasar { jenis: 'aset'; aset: NamaAset; warna?: string; balik?: boolean }
export interface ElFungsi extends Dasar { jenis: 'fungsi'; fungsi: Fungsi; huruf: Huruf; ukuran: number; warna: string; aksen: string; isi?: string;
  gaya?: string;
  /** Warna kartu di belakang isinya */
  latar?: string;
  /** Sudut tombol dan kartu; kosong berarti bulat penuh */
  radius?: number;
  /** Kosong berarti di tengah */
  rata?: Rata;
  /** Ruangnya ikut menyusut kalau isinya lebih pendek, dan bagiannya dilewati tamu kalau datanya kosong */
  lentur?: boolean;
  /** Fotonya hitam putih */
  mono?: boolean;
}
export type Elemen = ElTeks | ElBingkai | ElGambar | ElBentuk | ElAset | ElFungsi;

export interface LatarBagian { warna: string; warna2?: string; gambar?: string; tutup?: number }
export interface BagianKanvas { id: string; nama: string; tinggi: number; latar: LatarBagian; elemen: Elemen[]; pembuka?: boolean; buka?: CaraBuka; sembunyi?: boolean; /** Isinya tidak bisa dipilih, digeser, atau dihapus di editor */ kunci?: boolean }
export interface Dokumen { versi: 1; bagian: BagianKanvas[] }

export const MAKS_BAGIAN = 30;
export const MAKS_ELEMEN = 120;
export const TINGGI_LAYAR = 200;
export const DOKUMEN_KOSONG: Dokumen = { versi: 1, bagian: [{ id: 'b1', nama: 'Bagian 1', tinggi: TINGGI_LAYAR, latar: { warna: '#fbf8f1' }, elemen: [] }] };
export const idBaru = () => crypto.randomUUID().slice(0, 8);

type Mentah = Record<string, unknown>;
const daftar = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is Mentah => !!x && typeof x === 'object') : []);
const kata = (v: unknown, maks: number) => (typeof v === 'string' ? v.slice(0, maks) : '');
const ID = /^[\w-]{1,60}$/;
const angka = (v: unknown, min: number, maks: number, awal: number) => Math.round(Math.min(Math.max(typeof v === 'number' && Number.isFinite(v) ? v : awal, min), maks) * 100) / 100;
const warna = (v: unknown) => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : undefined);
const satu = <T extends string>(v: unknown, pilihan: readonly T[]) => pilihan.find((p) => p === v);
/** Foto unggahan pengguna, atau foto contoh milik aplikasi */
const alamat = (v: unknown) => (typeof v === 'string' && ((v.startsWith('/foto/') && kunciFoto(v)) || /^\/images\/[\w/-]{1,80}\.webp$/.test(v)) ? v : '');
const ringkas = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== false && v !== '')) as T;

function bacaFoto(v: unknown): Foto | undefined {
  const f = (v && typeof v === 'object' ? v : {}) as Mentah;
  const src = alamat(f.src);
  if (!src) return undefined;
  return ringkas({
    src, x: angka(f.x, 0, 100, 50), y: angka(f.y, 0, 100, 50), zoom: angka(f.zoom, 1, 5, 1), putar: ([90, 180, 270] as const).find((p) => p === f.putar),
    balikx: f.balikx === true, baliky: f.baliky === true, utuh: f.utuh === true,
  });
}

function bacaElemen(e: Mentah): Elemen | null {
  const id = kata(e.id, 60);
  if (!ID.test(id)) return null;
  const dasar = {
    id, nama: kata(e.nama, 60) || undefined, x: angka(e.x, -200, 200, 10), y: angka(e.y, -200, 2000, 10), l: angka(e.l, 1, 300, 40), t: angka(e.t, 0.2, 1500, 20),
    putar: angka(e.putar, -180, 180, 0) || undefined, pudar: e.pudar === undefined || e.pudar === 1 ? undefined : angka(e.pudar, 0.05, 1, 1),
    kunci: e.kunci === true, sembunyi: e.sembunyi === true, grup: ID.test(kata(e.grup, 60)) ? kata(e.grup, 60) : undefined, ...bacaAnimasi(e, e.jenis === 'teks'),
  };
  const garis = { garis: warna(e.garis), tebalgaris: e.tebalgaris === undefined ? undefined : angka(e.tebalgaris, 0, 10, 0.5) };
  switch (e.jenis) {
    case 'teks': return ringkas<Elemen>({
      ...dasar, jenis: 'teks', isi: kata(e.isi, 2000), isian: satu(e.isian, ISIAN), huruf: satu(e.huruf, HURUF) || 'klasik', ukuran: angka(e.ukuran, 2, 60, 5),
      tebal: ([300, 400, 500, 600, 700, 800, 900] as const).find((t) => t === e.tebal), miring: e.miring === true, rata: satu(e.rata, RATA) || 'tengah',
      jarak: e.jarak === undefined ? undefined : angka(e.jarak, 0.8, 3, 1.3), renggang: e.renggang === undefined ? undefined : angka(e.renggang, -0.1, 1, 0),
      warna: warna(e.warna) || '#33382f', latar: warna(e.latar), besar: e.besar === true, bayang: e.bayang === true,
      ...(warna(e.garis) && garis), hampa: !!warna(e.garis) && e.hampa === true, awalan: kata(e.awalan, 60) || undefined,
    });
    case 'bingkai': return ringkas<Elemen>({
      ...dasar, jenis: 'bingkai', bentuk: satu(e.bentuk, BENTUK) || 'kotak', radius: angka(e.radius, 0, 50, 0) || undefined, warna: warna(e.warna) || '#dfe3d6',
      ...garis, bayang: e.bayang === true, foto: bacaFoto(e.foto), isian: satu(e.isian, ISIAN_FOTO), mono: e.mono === true,
    });
    case 'gambar': {
      const foto = bacaFoto(e.foto);
      return foto ? ringkas<Elemen>({ ...dasar, jenis: 'gambar', foto, bayang: e.bayang === true, mono: e.mono === true }) : null;
    }
    case 'bentuk': return ringkas<Elemen>({ ...dasar, jenis: 'bentuk', bentuk: satu(e.bentuk, BENTUK) || 'kotak', radius: angka(e.radius, 0, 50, 0) || undefined, warna: warna(e.warna), ...garis });
    case 'aset': return typeof e.aset === 'string' && Object.hasOwn(UKURAN, e.aset) ? ringkas<Elemen>({ ...dasar, jenis: 'aset', aset: e.aset as NamaAset, warna: warna(e.warna), balik: e.balik === true }) : null;
    case 'fungsi': {
      const fungsi = satu(e.fungsi, FUNGSI);
      return fungsi ? ringkas<Elemen>({
        ...dasar, jenis: 'fungsi', fungsi, huruf: satu(e.huruf, HURUF) || 'tegas', ukuran: angka(e.ukuran, 2, 12, 3.9), warna: warna(e.warna) || '#33382f', aksen: warna(e.aksen) || '#5f6f52', isi: kata(e.isi, 60) || undefined,
        gaya: Object.keys(GAYA_BLOK[fungsi] || {}).find((g) => g === e.gaya), latar: warna(e.latar), radius: e.radius === undefined ? undefined : angka(e.radius, 0, 12, 0), lentur: e.lentur === true, mono: e.mono === true, rata: satu(e.rata, ['kiri', 'kanan'] as const),
      }) : null;
    }
    default: return null;
  }
}

/** Merapikan data dari database atau dari pengguna. Yang tidak dikenal dibuang, jadi hasilnya aman masuk ke CSS. */
export function bacaDokumen(raw: unknown): Dokumen {
  const dipakai = new Set<string>();
  const unik = (id: string) => ID.test(id) && !dipakai.has(id) && !!dipakai.add(id);
  let pembuka = false;
  const bagian = daftar((raw as Mentah | null)?.bagian).slice(0, MAKS_BAGIAN).flatMap((b): BagianKanvas[] => {
    const id = kata(b.id, 60);
    if (!unik(id)) return [];
    const l = (b.latar && typeof b.latar === 'object' ? b.latar : {}) as Mentah;
    const gambar = kata(l.gambar, 900);
    const buka = b.pembuka === true && !pembuka;
    pembuka ||= buka;
    return [ringkas({
      id, nama: kata(b.nama, 60) || 'Bagian', tinggi: angka(b.tinggi, 20, 1500, TINGGI_LAYAR),
      latar: ringkas({
        warna: warna(l.warna) || '#fbf8f1', warna2: warna(l.warna2), gambar: Object.hasOwn(LATAR, gambar) ? gambar : alamat(gambar) || undefined,
        tutup: l.tutup === undefined ? undefined : angka(l.tutup, 0, 0.95, 0),
      }),
      elemen: daftar(b.elemen).slice(0, MAKS_ELEMEN).flatMap((e) => { const el = bacaElemen(e); return el && unik(el.id) ? [el] : []; }),
      pembuka: buka, buka: bacaBuka(b.buka), sembunyi: b.sembunyi === true, kunci: b.kunci === true,
    })];
  });
  return bagian.length ? { versi: 1, bagian } : DOKUMEN_KOSONG;
}

/** Aset, latar bawaan, dan animasi yang dipakai, untuk memeriksa tingkatnya */
export function asetDokumen(d: Dokumen) {
  return new Set(d.bagian.flatMap((b) => [
    ...(b.latar.gambar && Object.hasOwn(LATAR, b.latar.gambar) ? [`latar:${b.latar.gambar}`] : []), ...(b.buka ? [kunciAnimasi('buka', b.buka)] : []), ...b.elemen.flatMap((e) => [...(e.jenis === 'aset' ? [e.aset as string] : []), ...animasiDipakai(e)]),
  ]));
}

const SEBUTAN_BENTUK: Record<Bentuk, string> = {
  kotak: 'Kotak', bulat: 'Lingkaran', lengkung: 'Lengkung', polaroid: 'Polaroid', hati: 'Hati', gumpal: 'Organik', bunga: 'Bunga', segienam: 'Segi enam', ketupat: 'Ketupat', bintang: 'Bintang', segitiga: 'Segitiga', garis: 'Garis',
};
export const namaBentuk = (b: Bentuk) => SEBUTAN_BENTUK[b];
export const NAMA_FUNGSI: Record<Fungsi, string> = {
  buka: 'Tombol buka undangan', tamu: 'Nama tamu', hitung: 'Hitung mundur', acara: 'Waktu dan tempat', bulan: 'Kalender', kalender: 'Simpan tanggal', galeri: 'Galeri foto', cerita: 'Cerita', hadiah: 'Hadiah', rsvp: 'RSVP dan ucapan',
};
export const NAMA_ISIAN: Record<Isian, string> = {
  nama: 'Nama acara', nama1: 'Nama panggilan 1', nama2: 'Nama panggilan 2', lengkap1: 'Nama lengkap 1', lengkap2: 'Nama lengkap 2', ortu1: 'Orang tua 1', ortu2: 'Orang tua 2', ig1: 'Instagram 1', ig2: 'Instagram 2', tanggal: 'Tanggal', angkahari: 'Angka tanggal', angkabulan: 'Angka bulan', jam: 'Jam', tempat: 'Tempat', alamat: 'Alamat',
};
/** Id baru untuk salinan; kelompoknya ikut baru supaya tidak menyatu dengan aslinya */
export function salin(elemen: Elemen[], geser = 0): Elemen[] {
  const grup = new Map<string, string>();
  return elemen.map((e) => ({ ...e, id: idBaru(), x: e.x + geser, y: e.y + geser, ...(e.grup && { grup: grup.get(e.grup) || (grup.set(e.grup, idBaru()), grup.get(e.grup)!) }) }));
}
