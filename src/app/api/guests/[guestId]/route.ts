import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { denyUnlessOwner, fail } from '@/lib/guests';

type Context = { params: Promise<{ guestId: string }> };

async function authorize({ params }: Context) {
  const { guestId } = await params;
  const { data, error } = await getAdminClient()
    .from('INVITATION_GUEST')
    .select('INVITATION_ID')
    .eq('GUEST_ID', guestId)
    .maybeSingle();
  if (error || !data) return { guestId, denied: fail('Tamu tidak ditemukan', 404) };
  return { guestId, denied: await denyUnlessOwner(data.INVITATION_ID) };
}

/** Menandai undangan sudah dikirim */
export async function PATCH(_req: NextRequest, context: Context) {
  const { guestId, denied } = await authorize(context);
  if (denied) return denied;
  const { error } = await getAdminClient()
    .from('INVITATION_GUEST')
    .update({ SENT_AT: new Date().toISOString() })
    .eq('GUEST_ID', guestId);
  if (error) return fail('Gagal memperbarui tamu', 500);
  return NextResponse.json({ success: true });
}

export async function DELETE(_req: NextRequest, context: Context) {
  const { guestId, denied } = await authorize(context);
  if (denied) return denied;
  const { error } = await getAdminClient()
    .from('INVITATION_GUEST')
    .delete()
    .eq('GUEST_ID', guestId);
  if (error) return fail('Gagal menghapus tamu', 500);
  return NextResponse.json({ success: true });
}
