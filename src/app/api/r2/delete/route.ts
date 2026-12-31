import { NextResponse } from 'next/server';
import { DeleteObjectCommand } from '@aws-sdk/client-s3';
import { fail } from '@/lib/guests';
import { denyUnlessOwnFile, r2 } from '@/lib/r2';

export async function DELETE(req: Request) {
  const body = await req.json().catch(() => null);
  const denied = await denyUnlessOwnFile(body?.key);
  if (denied) return denied;
  try {
    await r2.send(new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET!, Key: body.key }));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete error:', error);
    return fail('Berkas gagal dihapus.', 500);
  }
}
