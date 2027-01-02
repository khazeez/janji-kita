import { NextResponse } from 'next/server';
import { fail } from '@/lib/guests';
import { denyUnlessOwnFile, hapusBerkas } from '@/lib/r2';

export async function DELETE(req: Request) {
  const body = await req.json().catch(() => null);
  const denied = await denyUnlessOwnFile(body?.key);
  if (denied) return denied;
  try {
    return NextResponse.json({ success: true, deleted: await hapusBerkas(body.key) });
  } catch (error) {
    console.error('Delete error:', error);
    return fail('Berkas gagal dihapus.', 500);
  }
}
