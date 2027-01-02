// Susunan undangan buatan pengguna: bagian yang tampil, hiasan yang ditempel, dan bagian tema yang digeser.
// Semua jarak dan ukuran dalam persen lebar halaman, jadi hasilnya sama di semua HP.
// Kunci JSON harus huruf kecil semua: `transformKeys` mengubah kunci lain saat dibaca dari database.
import { UKURAN } from '@/theme/kit/ukuran';
import { animasiDipakai, bacaAnimasi, type Animasi } from './animasi';
import { fotoSendiri, kunciFoto } from './foto';
import { LATAR } from './latar';
import { eventName } from '@/lib/invitation';
import type { AllInvitationData, InvitationEvent } from '@/types/interface';

export type NamaAset = keyof typeof UKURAN;
export const BAGIAN_TEMA = ['open', 'photo', 'people', 'quote', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing'] as const;
export type Part = (typeof BAGIAN_TEMA)[number];
export const BAGIAN_BARU = ['teks', 'foto', 'galeri'] as const;
export type BagianBaru = (typeof BAGIAN_BARU)[number];

export interface Bagian {
  /** Bagian bawaan tema memakai nama jenisnya; yang ditambahkan memakai id acak */
  id: string;
  jenis: Part | BagianBaru;
  sembunyi?: boolean;
  /** Untuk `events`: bagian ini khusus satu acara */
  acara?: string;
  judul?: string;
  teks?: string;
  foto?: string[];
}

export type Jangkar = 'atas' | 'tengah' | 'bawah';
export const HURUF = ['tema', 'isi', 'sambung', 'tangan', 'klasik', 'anggun', 'tegas', 'ceria', 'mesin'] as const;
export type Huruf = (typeof HURUF)[number];
export const RATA = ['kiri', 'tengah', 'kanan'] as const;
export type Rata = (typeof RATA)[number];
export interface Tempelan extends Animasi {
  id: string;
  /** `cover`, `hero`, atau id bagian */
  bagian: string;
  jenis: 'aset' | 'foto' | 'teks';
  /** Nama aset, alamat foto, atau tulisannya */
  isi: string;
  /** Titik tengahnya: dari tepi kiri, dan dari garis jangkar di bagian itu */
  x: number;
  y: number;
  jangkar: Jangkar;
  lebar: number;
  /** Tinggi dibagi lebar, untuk foto unggahan */
  rasio?: number;
  putar?: number;
  balik?: boolean;
  belakang?: boolean;
  huruf?: (typeof HURUF)[number];
  ukuran?: number;
  warna?: string;
}

/** Perubahan pada satu elemen bawaan tema. Hanya berlaku di tema tempat ia diubah. */
export interface Geseran {
  tema: string;
  bagian: string;
  el: string;
  x?: number;
  y?: number;
  skala?: number;
  putar?: number;
  balik?: boolean;
  lapis?: 'depan' | 'belakang';
  /** Tembus pandang, 0,1 sampai 1 */
  pudar?: number;
  /** Tumpul sudut foto, persen */
  lengkung?: number;
  /** Lebar kolom tulisan, persen lebar halaman */
  lebar?: number;
  warna?: string;
  /** Warna di belakang tulisan, atau warna tombol */
  latar?: string;
  huruf?: Huruf;
  tebal?: 'ya' | 'tidak';
  miring?: 'ya' | 'tidak';
  rata?: Rata;
  sembunyi?: boolean;
}

/** Kalimat bawaan yang diganti pengguna. Ikut terbawa saat ganti tema. */
export interface Tulisan {
  bagian: string;
  el: string;
  isi: string;
}

/** Tampilan satu bagian, atau seluruh undangan kalau `bagian` berisi `semua`. Hanya untuk tema tempat ia diatur. */
export interface Latar {
  tema: string;
  bagian: string;
  warna?: string;
  /** Ada: gradasi dari `warna` ke sini */
  warna2?: string;
  /** Nama latar bawaan, atau alamat foto */
  gambar?: string;
  /** Seberapa pekat `warna` menutupi gambarnya, 0 sampai 0,95 */
  tutup?: number;
  judul?: string;
  tulisan?: string;
  tombol?: string;
  kartu?: string;
  hurufjudul?: Huruf;
  hurufisi?: Huruf;
  rata?: Rata;
  /** Ruang kosong atas dan bawah, persen lebar halaman */
  jarak?: number;
}

export interface Susunan {
  /** Kosong = urutan asli tema */
  bagian: Bagian[];
  tempelan: Tempelan[];
  geseran: Geseran[];
  tulisan: Tulisan[];
  latar: Latar[];
}

export const MAKS_TEMPELAN = 20;
export const MAKS_BAGIAN_BARU = 8;
export const SUSUNAN_KOSONG: Susunan = { bagian: [], tempelan: [], geseran: [], tulisan: [], latar: [] };

type Mentah = Record<string, unknown>;
const daftar = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is Mentah => !!x && typeof x === 'object') : []);
const kata = (v: unknown, maks: number) => (typeof v === 'string' ? v.slice(0, maks) : '');
const ID = /^[\w-]{1,60}$/;
const angka = (v: unknown, min: number, maks: number, awal: number) => {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : awal;
  return Math.round(Math.min(Math.max(n, min), maks) * 100) / 100;
};
const warna = (v: unknown) => (typeof v === 'string' && /^(#[0-9a-f]{6}|ink|accent)$/i.test(v) ? v : undefined);
const alamat = (v: unknown) => (typeof v === 'string' && (/^https:\/\/[^\s"'()<>\\]{4,900}$/.test(v) || (fotoSendiri(v) && kunciFoto(v))) ? v : '');
const satu = <T extends string>(v: unknown, pilihan: readonly T[]) => pilihan.find((p) => p === v);
/** Nilai bawaan tidak ikut disimpan */
const ringkas = <T extends object>(o: T) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== false && v !== '')) as T;

/** Merapikan data dari database atau dari pengguna. Yang tidak dikenal dibuang, jadi hasilnya aman masuk ke CSS. */
export function bacaSusunan(raw: unknown): Susunan {
  if (!raw || typeof raw !== 'object') return SUSUNAN_KOSONG;
  const { bagian, tempelan, geseran, tulisan, latar } = raw as Mentah;
  const dipakai = new Set<string>();
  let baru = 0;
  return {
    bagian: daftar(bagian).slice(0, 60).flatMap((b): Bagian[] => {
      const jenis = satu(b.jenis, [...BAGIAN_TEMA, ...BAGIAN_BARU]);
      const id = kata(b.id, 60);
      if (!jenis || !ID.test(id) || dipakai.has(id)) return [];
      if (satu(jenis, BAGIAN_BARU) && ++baru > MAKS_BAGIAN_BARU) return [];
      dipakai.add(id);
      return [ringkas({
        id, jenis, sembunyi: b.sembunyi === true, acara: jenis === 'events' ? kata(b.acara, 60) : undefined,
        judul: kata(b.judul, 80), teks: kata(b.teks, 1000),
        foto: Array.isArray(b.foto) ? b.foto.map(alamat).filter(Boolean).slice(0, 12) : undefined,
      })];
    }),
    tempelan: daftar(tempelan).slice(0, MAKS_TEMPELAN).flatMap((t): Tempelan[] => {
      const jenis = satu(t.jenis, ['aset', 'foto', 'teks'] as const);
      const isi = jenis === 'foto' ? alamat(t.isi) : kata(t.isi, jenis === 'teks' ? 300 : 60);
      if (!jenis || !isi || (jenis === 'aset' && !Object.hasOwn(UKURAN, isi)) || !ID.test(kata(t.id, 60)) || !ID.test(kata(t.bagian, 60))) return [];
      return [ringkas({
        id: kata(t.id, 60), bagian: kata(t.bagian, 60), jenis, isi,
        x: angka(t.x, -30, 130, 50), y: angka(t.y, -400, 2000, 0), jangkar: satu(t.jangkar, ['atas', 'tengah', 'bawah'] as const) || 'atas',
        lebar: angka(t.lebar, 4, 150, 30), rasio: jenis === 'foto' ? angka(t.rasio, 0.1, 10, 1) : undefined,
        putar: angka(t.putar, -180, 180, 0) || undefined, balik: t.balik === true, belakang: t.belakang === true,
        ...(jenis === 'teks' && { huruf: satu(t.huruf, HURUF) || 'tema', ukuran: angka(t.ukuran, 2.5, 30, 6) }),
        warna: warna(t.warna), ...bacaAnimasi(t, false),
      })];
    }),
    geseran: daftar(geseran).slice(0, 400).flatMap((g): Geseran[] => {
      const [tema, tempat, el] = [kata(g.tema, 40), kata(g.bagian, 60), kata(g.el, 90)];
      if (!/^[\w ]+$/.test(tema) || !ID.test(tempat) || !/^[\w-]+$/.test(el)) return [];
      const rapi = ringkas({
        tema, bagian: tempat, el, x: angka(g.x, -120, 120, 0) || undefined, y: angka(g.y, -400, 400, 0) || undefined,
        skala: g.skala === undefined ? undefined : angka(g.skala, 0.3, 3, 1), putar: angka(g.putar, -180, 180, 0) || undefined,
        balik: g.balik === true, lapis: satu(g.lapis, ['depan', 'belakang'] as const),
        pudar: g.pudar === undefined ? undefined : angka(g.pudar, 0.1, 1, 1), lengkung: g.lengkung === undefined ? undefined : angka(g.lengkung, 0, 50, 0),
        lebar: g.lebar === undefined ? undefined : angka(g.lebar, 10, 100, 80),
        warna: warna(g.warna), latar: warna(g.latar), huruf: satu(g.huruf, HURUF),
        tebal: satu(g.tebal, ['ya', 'tidak'] as const), miring: satu(g.miring, ['ya', 'tidak'] as const), rata: satu(g.rata, RATA), sembunyi: g.sembunyi === true,
      });
      return Object.keys(rapi).length > 3 ? [rapi] : [];
    }),
    tulisan: daftar(tulisan).slice(0, 150).flatMap((t): Tulisan[] => {
      const [tempat, el, isi] = [kata(t.bagian, 60), kata(t.el, 90), kata(t.isi, 1000)];
      return ID.test(tempat) && /^[\w-]+$/.test(el) && isi ? [{ bagian: tempat, el, isi }] : [];
    }),
    latar: daftar(latar).slice(0, 200).flatMap((l): Latar[] => {
      const [tema, tempat, gambar] = [kata(l.tema, 40), kata(l.bagian, 60), kata(l.gambar, 900)];
      if (!/^[\w ]+$/.test(tema) || !ID.test(tempat)) return [];
      const rapi = ringkas({
        tema, bagian: tempat, warna: warna(l.warna), warna2: warna(l.warna2), gambar: Object.hasOwn(LATAR, gambar) ? gambar : alamat(gambar),
        tutup: l.tutup === undefined ? undefined : angka(l.tutup, 0, 0.95, 0),
        judul: warna(l.judul), tulisan: warna(l.tulisan), tombol: warna(l.tombol), kartu: warna(l.kartu),
        hurufjudul: satu(l.hurufjudul, HURUF), hurufisi: satu(l.hurufisi, HURUF), rata: satu(l.rata, RATA),
        jarak: l.jarak === undefined ? undefined : angka(l.jarak, 0, 60, 13),
      });
      return Object.keys(rapi).length > 2 ? [rapi] : [];
    }),
  };
}

/** Urutan lengkap: susunan pengguna, ditambah bagian tema yang belum tercatat di sana. Penutup selalu terakhir. */
export function urutkan(bawaan: readonly Part[], tersimpan: Bagian[]): Bagian[] {
  const hasil: Bagian[] = tersimpan.length ? [...tersimpan] : [];
  bawaan.forEach((jenis, i) => {
    if (hasil.some((b) => b.id === jenis)) return;
    // Disisipkan sesudah tetangganya di urutan asli
    const sebelum = bawaan.slice(0, i).reverse().map((j) => hasil.findIndex((b) => b.id === j)).find((at) => at >= 0) ?? -1;
    hasil.splice(sebelum + 1, 0, { id: jenis, jenis });
  });
  return [...hasil.filter((b) => b.jenis !== 'closing'), ...hasil.filter((b) => b.jenis === 'closing')];
}

/** Acara yang tampil di sebuah bagian `events`. Bagian utama memuat semua yang tidak punya bagian sendiri. */
export function acaraDi(bagian: Bagian, semua: Bagian[], events: InvitationEvent[]) {
  if (bagian.acara) return events.filter((e) => e.eventId === bagian.acara);
  const sendiri = new Set(semua.map((b) => b.acara).filter(Boolean));
  return events.filter((e) => !sendiri.has(e.eventId));
}

/** Semua bagian berjenis ini dilepas dari undangan */
export function dilepas(data: AllInvitationData, jenis: Part) {
  const sejenis = bacaSusunan(data.invitationDataUser?.layout).bagian.filter((b) => b.jenis === jenis);
  return sejenis.length > 0 && sejenis.every((b) => b.sembunyi);
}

const NAMA: Record<Bagian['jenis'], string> = {
  open: 'Salam pembuka', photo: 'Foto utama', people: 'Profil', quote: 'Kutipan', story: 'Cerita', events: 'Acara', calendar: 'Simpan tanggal',
  count: 'Hitung mundur', gallery: 'Galeri', gift: 'Hadiah', rsvp: 'RSVP', closing: 'Penutup', teks: 'Teks', foto: 'Foto besar', galeri: 'Galeri tambahan',
};
export function namaBagian(b: Bagian, events: InvitationEvent[]) {
  const acara = b.acara && events.find((e) => e.eventId === b.acara);
  if (acara) return eventName(acara);
  return b.judul?.trim() || NAMA[b.jenis];
}

/** Foto di dalam susunan, supaya tidak ikut terhapus dari penyimpanan */
export const fotoSusunan = (s: Susunan) => [...s.latar.map((l) => l.gambar).filter(fotoSendiri), ...s.bagian.flatMap((b) => b.foto || []), ...s.tempelan.filter((t) => t.jenis === 'foto').map((t) => t.isi)];

/** Aset, latar bawaan, dan animasi yang dipakai, untuk memeriksa tingkatnya */
export const asetSusunan = (s: Susunan): string[] => [
  ...s.tempelan.flatMap((t) => [...(t.jenis === 'aset' ? [t.isi] : []), ...animasiDipakai(t)]), ...s.latar.flatMap((l) => (l.gambar && Object.hasOwn(LATAR, l.gambar) ? [`latar:${l.gambar}`] : [])),
];
