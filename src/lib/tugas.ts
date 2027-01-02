import type { AllInvitationData, GuestBook } from '@/types/interface';
import type { Guest } from '@/types/guest';
import { acaraTerdekat, linkKurang, namaDesain, segeraHabis, sisaHari } from './desain';
import { eventName } from './invitation';
import { invitationState } from './invitationState';

export interface Tugas { id: string; undangan: string; isi: string; aksi: string; href: string; penting?: boolean }
export interface KabarTamu { tamu?: Guest[]; ucapan?: GuestBook[] }
const HARI = 86400000;

/** Hal yang perlu dikerjakan pemilik untuk satu undangan. Yang datanya gagal dimuat dilewati, bukan dianggap kosong. */
export function tugasUndangan(d: AllInvitationData, { tamu, ucapan }: KabarTamu = {}, kini = Date.now()): Tugas[] {
  const keadaan = invitationState(d);
  const acara = acaraTerdekat(d, kini);
  const mulai = acara ? Date.parse(acara.startTime) : 0;
  const hari = Math.ceil((mulai - kini) / HARI);
  const id = d.invitationId;
  const editor = `/invitation/${id}/preview`;
  const hasil: Tugas[] = [];
  const tambah = (jenis: string, isi: string, aksi: string, href: string, penting?: boolean) => hasil.push({ id: `${id}-${jenis}`, undangan: namaDesain(d), isi, aksi, href, penting });
  if (keadaan === 'expired') return hasil;
  if (keadaan === 'draft') {
    if (acara && mulai > kini && hari <= 45) tambah('draf', `Acaranya ${hari} hari lagi, undangannya belum aktif.`, 'Lanjutkan', editor, hari <= 14);
    return hasil;
  }
  if (segeraHabis(d, kini)) tambah('habis', `Link-nya mati ${sisaHari(d, kini)} hari lagi.`, 'Perpanjang', `/dashboard/published#${id}`, true);
  else if (mulai > kini && linkKurang(d, kini)) tambah('habis', 'Link-nya mati sebelum hari acara.', 'Perpanjang', `/dashboard/published#${id}`, true);
  const baru = ucapan?.filter((u) => u.message?.trim() && kini - Date.parse(u.createdAt) < 7 * HARI).length;
  if (baru) tambah('ucapan', `${baru} ucapan masuk minggu ini.`, 'Baca', `/dashboard/attendance?inv=${id}`);
  // Setelah acaranya lewat, tidak ada lagi yang perlu disiapkan
  if (acara && mulai < kini) return hasil;
  if (!acara) tambah('tanggal', 'Tanggal acaranya belum diisi.', 'Isi', editor, true);
  else if (!acara.location?.trim()) tambah('lokasi', `Lokasi ${eventName(acara)} belum diisi.`, 'Isi', editor, true);
  const diundang = tamu?.filter((t) => !t.isWalkIn);
  const belum = diundang?.filter((t) => t.rsvpStatus === 'PENDING').length;
  if (diundang && !diundang.length) tambah('tamu', 'Daftar tamunya masih kosong.', 'Tambah tamu', `/dashboard/guests?inv=${id}`);
  else if (belum) tambah('jawaban', `${belum} tamu belum menjawab.`, 'Lihat', `/dashboard/guests?inv=${id}`);
  return hasil;
}
