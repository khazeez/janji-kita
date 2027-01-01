import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { denyUnlessOwner, fail, toEventIds, toPax, toText } from '@/lib/guests';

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

/** Dengan `guest`: mengubah data tamu. Tanpa isi: menandai undangan sudah dikirim. Kode dan QR tamu tidak berubah. */
export async function PATCH(req: NextRequest, context: Context) {
  const { guestId, denied } = await authorize(context);
  if (denied) return denied;
  const guest = (await req.json().catch(() => null))?.guest;
  if (guest && !toText(guest.name, 120)) return fail('Nama tamu wajib diisi', 400);
  const { error } = await getAdminClient()
    .from('INVITATION_GUEST')
    .update(guest ? {
      GUEST_NAME: toText(guest.name, 120),
      PHONE: toText(guest.phone, 30) || null,
      GUEST_GROUP: toText(guest.group, 60) || null,
      MAX_PAX: toPax(guest.maxPax, 50, 2),
      EVENT_IDS: toEventIds(guest.eventIds),
    } : { SENT_AT: new Date().toISOString() })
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
