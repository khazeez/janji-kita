import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { createCheckinToken, createGreetingKey, denyUnlessOwner, fail } from '@/lib/guests';
import { getPaidPackage } from '@/lib/packageAccess';

/** Mengambil link check-in; dibuat kalau belum ada, diganti kalau rotate = true. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const denied = await denyUnlessOwner(body?.invitationId);
  if (denied) return denied;
  const paid = await getPaidPackage(body.invitationId);
  if (paid && !paid.hasCheckin) return fail('Check-in QR ada di kelas Seru dan Spesial. Naik kelas dulu, cukup bayar selisihnya.', 403);

  const admin = getAdminClient();
  const { error: writeError } = await admin.from('INVITATION_CHECKIN_LINK').upsert(
    { INVITATION_ID: body.invitationId, TOKEN: createCheckinToken() },
    { onConflict: 'INVITATION_ID', ignoreDuplicates: body.rotate !== true }
  );
  const { data, error } = await admin
    .from('INVITATION_CHECKIN_LINK')
    .select('TOKEN')
    .eq('INVITATION_ID', body.invitationId)
    .maybeSingle();

  if (writeError || error || !data) {
    console.error('Error preparing check-in link:', writeError || error);
    return fail('Gagal menyiapkan link check-in', 500);
  }
  return NextResponse.json({ token: data.TOKEN, greetingKey: createGreetingKey(body.invitationId, data.TOKEN) });
}
