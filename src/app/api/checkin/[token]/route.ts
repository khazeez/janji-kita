import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { transformKeys } from '@/lib/utils';
import { createGuestCode, fail, getInvitationIdByToken, toPax, toText } from '@/lib/guests';

type Context = { params: Promise<{ token: string }> };

// Sengaja tanpa PHONE: link ini dipegang penerima tamu, bukan pemilik undangan
const COLUMNS =
  'GUEST_ID, GUEST_CODE, GUEST_NAME, GUEST_GROUP, MAX_PAX, RSVP_STATUS, RSVP_PAX, CHECKED_IN_AT, CHECKED_IN_PAX, IS_WALK_IN';
const PAGE = 1000;
const INVALID_LINK = 'Link check-in tidak berlaku. Minta link terbaru ke pemilik acara.';

export async function GET(_req: NextRequest, { params }: Context) {
  try {
    const invitationId = await getInvitationIdByToken((await params).token);
    if (!invitationId) return fail(INVALID_LINK, 404);

    const admin = getAdminClient();
    const rows: unknown[] = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await admin
        .from('INVITATION_GUEST')
        .select(COLUMNS)
        .eq('INVITATION_ID', invitationId)
        .order('GUEST_NAME')
        .order('GUEST_ID')
        .range(from, from + PAGE - 1);
      if (error) throw new Error(error.message);
      rows.push(...data);
      if (data.length < PAGE) break;
    }
    return NextResponse.json({ data: transformKeys(rows) });
  } catch (error) {
    console.error('Error loading check-in list:', error);
    return fail('Gagal memuat daftar tamu', 500);
  }
}

export async function POST(req: NextRequest, { params }: Context) {
  try {
    const invitationId = await getInvitationIdByToken((await params).token);
    if (!invitationId) return fail(INVALID_LINK, 404);

    const body = await req.json().catch(() => null);
    const admin = getAdminClient();
    const now = new Date().toISOString();

    if (body?.action === 'walk-in') {
      const name = toText(body.name, 120);
      if (!name) return fail('Nama tamu wajib diisi', 400);
      const pax = toPax(body.pax);
      const { data, error } = await admin
        .from('INVITATION_GUEST')
        .insert({
          INVITATION_ID: invitationId,
          GUEST_CODE: createGuestCode(),
          GUEST_NAME: name,
          MAX_PAX: pax,
          IS_WALK_IN: true,
          CHECKED_IN_AT: now,
          CHECKED_IN_PAX: pax,
        })
        .select(COLUMNS)
        .single();
      if (error) throw new Error(error.message);
      return NextResponse.json({ data: transformKeys(data) }, { status: 201 });
    }

    if (!body?.guestId) return fail('Tamu wajib dipilih', 400);

    if (body.action === 'undo') {
      const { error } = await admin
        .from('INVITATION_GUEST')
        .update({ CHECKED_IN_AT: null, CHECKED_IN_PAX: null })
        .eq('INVITATION_ID', invitationId)
        .eq('GUEST_ID', body.guestId);
      if (error) throw new Error(error.message);
      return NextResponse.json({ success: true });
    }

    // Filter "belum check-in" membuat dua petugas tidak bisa menerima QR yang sama
    const { data: updated, error } = await admin
      .from('INVITATION_GUEST')
      .update({ CHECKED_IN_AT: now, CHECKED_IN_PAX: toPax(body.pax) })
      .eq('INVITATION_ID', invitationId)
      .eq('GUEST_ID', body.guestId)
      .is('CHECKED_IN_AT', null)
      .select(COLUMNS)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (updated) return NextResponse.json({ data: transformKeys(updated) });

    const { data: existing, error: readError } = await admin
      .from('INVITATION_GUEST')
      .select(COLUMNS)
      .eq('INVITATION_ID', invitationId)
      .eq('GUEST_ID', body.guestId)
      .maybeSingle();
    if (readError) throw new Error(readError.message);
    if (!existing) return fail('Tamu tidak ditemukan', 404);
    return NextResponse.json(
      { error: 'Tamu ini sudah check-in', data: transformKeys(existing) },
      { status: 409 }
    );
  } catch (error) {
    console.error('Error during check-in:', error);
    return fail('Check-in gagal disimpan', 500);
  }
}
