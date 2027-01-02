import type { FotoPustaka } from '@/hooks/useData';
import { convertToWebP } from '@/lib/imageConverter';
import { requestJson } from '@/lib/requestJson';

/** Mengecilkan, mencatat, lalu mengunggah satu foto ke pustaka akun */
export async function unggahPustaka(file: File): Promise<FotoPustaka> {
  const gambar = await convertToWebP(file, 0.82, 1600, 1600);
  const [blob, ukuran] = await Promise.all([
    fetch(gambar).then((r) => r.blob()),
    new Promise<{ lebar: number; tinggi: number }>((ok, gagal) => {
      const img = new Image();
      img.onload = () => ok({ lebar: img.naturalWidth, tinggi: img.naturalHeight });
      img.onerror = () => gagal(new Error('Foto ini tidak bisa dibaca.'));
      img.src = gambar;
    }),
  ]);
  const { data, uploadUrl } = await requestJson<{ data: FotoPustaka; uploadUrl: string }>('/api/media', 'POST', {
    nama: file.name, jenis: 'image/webp', ukuran: blob.size, ...ukuran,
  });
  try {
    const res = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': 'image/webp' }, body: blob });
    if (!res.ok) throw new Error('Foto gagal diunggah.');
  } catch (e) {
    hapusPustaka(data.id).catch(() => {}); // catatannya tidak boleh tertinggal tanpa berkas
    throw e;
  }
  return data;
}

export const hapusPustaka = (id: string) => requestJson('/api/media', 'DELETE', { id });
