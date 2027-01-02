import { NextResponse } from 'next/server';
import { fail } from '@/lib/guests';
import { alamatFoto } from '@/lib/foto';
import { denyUnlessOwnFile, izinUnggah, masalahFoto } from '@/lib/r2';

/** Izin mengunggah satu foto ke folder undangan milik sendiri, berlaku satu menit */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const denied = await denyUnlessOwnFile(body?.key);
  if (denied) return denied;
  const masalah = masalahFoto(body.contentType, body.fileSize);
  if (masalah) return fail(masalah, 400);

  try {
    return NextResponse.json({ uploadUrl: await izinUnggah(body.key, body.contentType, body.fileSize), publicUrl: alamatFoto(body.key) });
  } catch (error) {
    console.error('Upload URL generation error:', error);
    return fail('Foto gagal diunggah.', 500);
  }
}
