import { namaAset, namaHiasan } from './asetHiasan';
import type { Pilihan } from './kanvasSusun';
import { namaBagian, type Bagian, type Susunan } from './susunan';
import type { InvitationEvent } from '@/types/interface';

const NAMA: [RegExp, string][] = [
  [/^tombol-lewati/, 'Tombol lewati'], [/tombol$/, 'Tombol'], [/^acara-.{36}-nama$/, 'Nama acara'], [/^acara-.{36}-tanggal$/, 'Tanggal acara'], [/^acara-.{36}-jam$/, 'Jam acara'], [/^acara-.{36}-angka$/, 'Angka besar'], [/^acara-.{36}-lokasi$/, 'Lokasi'], [/^acara-.{36}-alamat$/, 'Alamat'],
  [/^acara/, 'Satu acara'], [/^momen\d+-kapan/, 'Waktu cerita'], [/^momen\d+-judul/, 'Judul cerita'], [/^momen\d+-isi/, 'Isi cerita'], [/^momen/, 'Satu cerita'], [/^cerita/, 'Semua cerita'],
  [/^hadiah\d+-judul/, 'Nama bank'], [/^hadiah\d+-nomor/, 'Nomor'], [/^hadiah\d+-pemilik/, 'Atas nama'], [/^hadiah\d+/, 'Satu hadiah'], [/^hadiah/, 'Semua hadiah'],
  [/^hitung\d/, 'Angka hitung mundur'], [/^hitung/, 'Hitung mundur'], [/^nama/, 'Nama'], [/^judul/, 'Judul'], [/^tanggal/, 'Tanggal'], [/^galeri/, 'Semua foto'], [/^foto/, 'Foto'], [/^orang/, 'Satu profil'], [/^peran/, 'Sebutan'],
  [/^ortu/, 'Nama orang tua'], [/^ig/, 'Instagram'], [/^dan/, 'Tanda &'], [/^kalender/, 'Kalender'], [/^tamu-sapa/, 'Sapaan tamu'], [/^tamu/, 'Nama tamu'], [/^salam/, 'Salam'], [/^kutipan-asal/, 'Sumber kutipan'], [/^kutipan/, 'Kutipan'],
  [/^label/, 'Label'], [/^bismillah/, 'Bismillah'], [/^aksara/, 'Tulisan aksara'], [/^menu/, 'Daftar acara'], [/^kepala/, 'Tulisan atas'],
];
export const namaElemen = (el: string) => (el.startsWith('h-') ? namaHiasan(el) : NAMA.find(([pola]) => pola.test(el))?.[1] || 'Tulisan');

export function namaTempat(id: string, bagian: Bagian[], events: InvitationEvent[]) {
  if (id === 'cover') return 'Pembuka';
  if (id === 'hero') return 'Paling atas';
  const b = bagian.find((x) => x.id === id);
  return b ? namaBagian(b, events) : 'Bagian yang sudah dihapus';
}

export function namaPilihan(p: Pilihan, s: Susunan, bagian: Bagian[], events: InvitationEvent[]) {
  if (p.jenis === 'bagian') return namaTempat(p.bagian, bagian, events);
  if (p.jenis === 'geser') return namaElemen(p.el);
  const t = s.tempelan.find((i) => i.id === p.id);
  return !t ? 'Hiasan' : t.jenis === 'teks' ? 'Teks tambahan' : t.jenis === 'foto' ? 'Gambar kamu' : namaAset(t.isi);
}
