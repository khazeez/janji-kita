import { NextResponse } from 'next/server';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { fail } from '@/lib/guests';
import { denyUnlessOwnFile, r2 } from '@/lib/r2';

const TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const MAX_SIZE = 10 * 1024 * 1024;

/** Izin mengunggah satu foto ke folder undangan milik sendiri, berlaku satu menit */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const denied = await denyUnlessOwnFile(body?.key);
  if (denied) return denied;
  if (!TYPES.includes(body.contentType)) return fail('Berkas harus berupa foto.', 400);
  if (!(Number(body.fileSize) > 0 && Number(body.fileSize) <= MAX_SIZE)) return fail('Ukuran foto maksimal 10 MB.', 400);

  try {
    const uploadUrl = await getSignedUrl(
      r2, new PutObjectCommand({ Bucket: process.env.R2_BUCKET!, Key: body.key, ContentType: body.contentType }), { expiresIn: 60 }
    );
    return NextResponse.json({ uploadUrl, publicUrl: `${process.env.R2_PUBLIC_URL}/${body.key}` });
  } catch (error) {
    console.error('Upload URL generation error:', error);
    return fail('Foto gagal diunggah.', 500);
  }
}
