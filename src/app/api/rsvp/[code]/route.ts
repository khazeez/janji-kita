import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { transformKeys } from '@/lib/utils';
import { fail, toPax } from '@/lib/guests';

type Context = { params: Promise<{ code: string }> };
const COLUMNS = 'INVITATION_ID, GUEST_CODE, GUEST_NAME, MAX_PAX, RSVP_STATUS, RSVP_PAX';

async function findGuest({ params }: Context) {
  return getAdminClient()
    .from('INVITATION_GUEST')
    .select(COLUMNS)
    .eq('GUEST_CODE', (await params).code.toUpperCase())
    .maybeSingle();
}

export async function GET(_req: NextRequest, context: Context) {
  const { data, error } = await findGuest(context);
  if (error) return fail('Gagal memuat data tamu', 500);
  if (!data) return fail('Kode tamu tidak ditemukan', 404);
  return NextResponse.json({ data: transformKeys(data) });
}

export async function POST(req: NextRequest, context: Context) {
  const body = await req.json().catch(() => null);
  if (!['ATTENDING', 'NOT_ATTENDING', 'MAYBE'].includes(body?.status)) {
    return fail('Pilih status kehadiran', 400);
  }
  const { data: guest, error } = await findGuest(context);
  if (error) return fail('Gagal memuat data tamu', 500);
  if (!guest) return fail('Kode tamu tidak ditemukan', 404);

  const { data, error: updateError } = await getAdminClient()
    .from('INVITATION_GUEST')
    .update({
      RSVP_STATUS: body.status,
      RSVP_PAX: body.status === 'NOT_ATTENDING' ? 0 : toPax(body.pax, guest.MAX_PAX),
      RSVP_AT: new Date().toISOString(),
    })
    .eq('GUEST_CODE', guest.GUEST_CODE)
    .select(COLUMNS)
    .single();
  if (updateError) {
    console.error('Error saving RSVP:', updateError);
    return fail('Konfirmasi gagal disimpan', 500);
  }
  return NextResponse.json({ data: transformKeys(data) });
}
