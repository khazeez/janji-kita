import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { transformKeys } from '@/lib/utils';
import { createGuestCode, denyUnlessOwner, fail, toEventIds, toPax, toText } from '@/lib/guests';
import { getPaidPackage } from '@/lib/packageAccess';

const PAGE = 1000; // batas baris per permintaan di Supabase

export async function GET(req: NextRequest) {
  const invitationId = req.nextUrl.searchParams.get('invitationId');
  const denied = await denyUnlessOwner(invitationId);
  if (denied) return denied;

  const rows: unknown[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await getAdminClient()
      .from('INVITATION_GUEST')
      .select('*')
      .eq('INVITATION_ID', invitationId)
      .order('CREATED_AT')
      .order('GUEST_ID')
      .range(from, from + PAGE - 1);
    if (error) {
      console.error('Error fetching guests:', error);
      return fail('Gagal memuat daftar tamu', 500);
    }
    rows.push(...data);
    if (data.length < PAGE) break;
  }
  return NextResponse.json({ data: transformKeys(rows) });
}

/** Mengatur acara yang dilihat sekelompok tamu */
export async function PATCH(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const denied = await denyUnlessOwner(body?.invitationId);
  if (denied) return denied;
  const ids = Array.isArray(body.guestIds) ? body.guestIds.map(String).slice(0, 5000) : [];
  if (!ids.length) return fail('Pilih tamunya dulu', 400);
  // Dibagi supaya alamat permintaannya tidak kepanjangan
  for (let i = 0; i < ids.length; i += 100) {
    const { error } = await getAdminClient().from('INVITATION_GUEST').update({ EVENT_IDS: toEventIds(body.eventIds) })
      .eq('INVITATION_ID', body.invitationId).in('GUEST_ID', ids.slice(i, i + 100));
    if (error) {
      console.error('Error updating guest events:', error);
      return fail('Acara tamu gagal disimpan', 500);
    }
  }
  return NextResponse.json({ count: ids.length });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const denied = await denyUnlessOwner(body?.invitationId);
  if (denied) return denied;

  if (!Array.isArray(body.guests)) return fail('Daftar tamu tidak valid', 400);
  if (body.guests.length > 2000) return fail('Maksimal 2000 tamu sekali impor', 400);

  const rows = body.guests
    .map((g: Record<string, unknown> | null) => ({
      INVITATION_ID: body.invitationId,
      GUEST_CODE: createGuestCode(),
      GUEST_NAME: toText(g?.name, 120),
      PHONE: toText(g?.phone, 30) || null,
      GUEST_GROUP: toText(g?.group, 60) || null,
      MAX_PAX: toPax(g?.maxPax, 50, 2),
      EVENT_IDS: toEventIds(g?.eventIds),
    }))
    .filter((g: { GUEST_NAME: string }) => g.GUEST_NAME);
  if (rows.length === 0) return fail('Nama tamu wajib diisi', 400);

  const paid = await getPaidPackage(body.invitationId);
  if (paid?.maxGuests) {
    const { data, error: countError } = await getAdminClient()
      .from('INVITATION_GUEST').select('GUEST_ID').eq('INVITATION_ID', body.invitationId).eq('IS_WALK_IN', false).limit(paid.maxGuests);
    if (countError) {
      console.error('Error counting guests:', countError);
      return fail('Gagal menyimpan tamu', 500);
    }
    const left = paid.maxGuests - data.length;
    if (rows.length > left) {
      return fail(`Undangan dari kredit gratis untuk ${paid.maxGuests} tamu, ${left ? `sisa ${left} lagi` : 'dan daftarnya sudah penuh'}. Undangan dari kredit berbayar tanpa batas.`, 409);
    }
  }

  const { error } = await getAdminClient().from('INVITATION_GUEST').insert(rows);
  if (error) {
    console.error('Error inserting guests:', error);
    return fail('Gagal menyimpan tamu', 500);
  }
  return NextResponse.json({ count: rows.length }, { status: 201 });
}
