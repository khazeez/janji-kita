import { NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { alamatFoto, kunciMedia } from '@/lib/foto';
import { fail, toText } from '@/lib/guests';
import { akunMasuk, siapkanAkun } from '@/lib/hak';
import { KEBIJAKAN } from '@/lib/kebijakan';
import { hapusBerkas, izinUnggah, masalahFoto } from '@/lib/r2';

const media = () => getAdminClient().from('USER_MEDIA');
const KOLOM = 'MEDIA_ID, FILE_NAME, WIDTH, HEIGHT, FILE_SIZE, CREATED_AT';
const habis = () => fail('Sesi login habis. Silakan login ulang.', 401);
const rapikan = (m: { MEDIA_ID: string; FILE_NAME: string; WIDTH: number; HEIGHT: number; FILE_SIZE: number; CREATED_AT: string }) => ({
  id: m.MEDIA_ID, src: alamatFoto(kunciMedia(m.MEDIA_ID)), nama: m.FILE_NAME, lebar: m.WIDTH, tinggi: m.HEIGHT, ukuran: m.FILE_SIZE, dibuat: m.CREATED_AT,
});

/** Pustaka foto akun ini */
export async function GET() {
  const user = await akunMasuk();
  if (!user) return habis();
  const { data, error } = await media().select(KOLOM).eq('USER_ID', user.id).order('CREATED_AT', { ascending: false }).limit(KEBIJAKAN.maksFoto);
  if (error) {
    console.error('Error loading media:', error);
    return fail('Foto gagal dimuat.', 500);
  }
  return NextResponse.json({ data: data.map(rapikan) });
}

/** Mencatat foto baru dan memberi izin unggah satu menit */
export async function POST(req: Request) {
  const user = await akunMasuk();
  if (!user) return habis();
  const body = await req.json().catch(() => null);
  const masalah = masalahFoto(body?.jenis, body?.ukuran);
  if (masalah || body.jenis !== 'image/webp') return fail(masalah || 'Berkas harus berupa foto.', 400);
  const sisi = (v: unknown) => (Number.isInteger(v) && Number(v) > 0 && Number(v) <= 20000 ? Number(v) : null);
  const [lebar, tinggi] = [sisi(body.lebar), sisi(body.tinggi)];
  if (!lebar || !tinggi) return fail('Ukuran foto tidak terbaca.', 400);
  try {
    await siapkanAkun(user);
    const jumlah = await media().select('MEDIA_ID', { count: 'exact', head: true }).eq('USER_ID', user.id);
    if (jumlah.error) throw new Error(jumlah.error.message);
    if ((jumlah.count ?? 0) >= KEBIJAKAN.maksFoto) return fail(`Pustakamu sudah ${KEBIJAKAN.maksFoto} foto. Hapus yang tidak dipakai dulu.`, 409);
    const { data, error } = await media().insert({
      USER_ID: user.id, FILE_NAME: toText(body.nama, 120) || 'Foto', WIDTH: lebar, HEIGHT: tinggi, FILE_SIZE: body.ukuran,
    }).select(KOLOM).single();
    if (error) throw new Error(error.message);
    return NextResponse.json({ data: rapikan(data), uploadUrl: await izinUnggah(kunciMedia(data.MEDIA_ID), body.jenis, body.ukuran) });
  } catch (error) {
    console.error('Error adding media:', error);
    return fail('Foto gagal diunggah.', 500);
  }
}

/** Foto yang masih dipakai desain mana pun tidak dihapus */
export async function DELETE(req: Request) {
  const user = await akunMasuk();
  if (!user) return habis();
  const id = toText((await req.json().catch(() => null))?.id, 36);
  const { data, error } = await media().select('MEDIA_ID').eq('MEDIA_ID', id).eq('USER_ID', user.id).maybeSingle();
  if (error || !data) return fail('Foto tidak ditemukan.', 404);
  try {
    if (!(await hapusBerkas(kunciMedia(data.MEDIA_ID)))) return fail('Foto ini masih dipakai di desainmu. Lepas dulu dari sana.', 409);
    const hapus = await media().delete().eq('MEDIA_ID', data.MEDIA_ID);
    if (hapus.error) throw new Error(hapus.error.message);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Error deleting media:', err);
    return fail('Foto gagal dihapus.', 500);
  }
}
