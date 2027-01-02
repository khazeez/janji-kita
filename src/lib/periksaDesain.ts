import { fotoBingkai, fungsiTerisi, nilaiIsian } from '@/kanvas/isian';
import type { AllInvitationData } from '@/types/interface';
import { NAMA_FUNGSI, NAMA_ISIAN, type Dokumen, type Fungsi, type Isian } from './dokumen';
import { getInvitationView } from './invitation';

export const TULISAN_AWAL = 'Tulis di sini';
export type TempatData = 'nama' | 'acara' | 'galeri' | 'cerita' | 'hadiah';
export const tempatIsian = (i: Isian): TempatData => (['tanggal', 'angkahari', 'angkabulan', 'jam', 'tempat', 'alamat'].includes(i) ? 'acara' : 'nama');
export const tempatFungsi: Partial<Record<Fungsi, TempatData>> = { hitung: 'acara', acara: 'acara', bulan: 'acara', kalender: 'acara', galeri: 'galeri', cerita: 'cerita', hadiah: 'hadiah' };

export interface Temuan { pesan: string; bagian: string; elemen?: string; data?: TempatData }

/** Yang masih kosong di desain. Hanya mengingatkan; semua boleh tetap terbit. */
export function periksaDesain(data: AllInvitationData, dok: Dokumen): Temuan[] {
  const view = getInvitationView(data);
  const sudah = new Set<string>();
  return dok.bagian.filter((b) => !b.sembunyi).flatMap((b) => {
    const el = b.elemen.filter((e) => !e.sembunyi);
    const kosong = el.filter((e) => e.jenis === 'bingkai' && !fotoBingkai(e, { data, view }));
    const hasil: Temuan[] = [];
    if (!el.length) hasil.push({ pesan: `Bagian ${b.nama} masih kosong`, bagian: b.id });
    if (b.pembuka && el.length && !el.some((e) => e.jenis === 'fungsi' && e.fungsi === 'buka')) hasil.push({ pesan: `${b.nama} belum punya tombol buka undangan`, bagian: b.id });
    if (kosong.length) hasil.push({ pesan: `${kosong.length} bingkai di ${b.nama} belum berisi foto`, bagian: b.id, elemen: kosong[0].id });
    for (const e of el) {
      if (e.jenis === 'teks' && !e.isian && e.isi.trim() === TULISAN_AWAL) hasil.push({ pesan: `Masih ada "${TULISAN_AWAL}" di ${b.nama}`, bagian: b.id, elemen: e.id });
      const [kunci, nama, tempat, terisi] = e.jenis === 'teks' && e.isian ? [e.isian, NAMA_ISIAN[e.isian], tempatIsian(e.isian), !!nilaiIsian(e.isian, { data, view })]
        : e.jenis === 'fungsi' && tempatFungsi[e.fungsi] ? [`f-${e.fungsi}`, NAMA_FUNGSI[e.fungsi], tempatFungsi[e.fungsi], fungsiTerisi(e.fungsi, { data, view })] : [];
      if (!kunci || terisi || sudah.has(kunci)) continue;
      sudah.add(kunci);
      hasil.push({ pesan: `${nama} belum diisi`, bagian: b.id, elemen: e.id, data: tempat });
    }
    return hasil;
  });
}
