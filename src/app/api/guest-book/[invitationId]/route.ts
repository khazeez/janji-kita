import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { fail, toText } from '@/lib/guests';
import { transformKeys } from '@/lib/utils';

type Context = { params: Promise<{ invitationId: string }> };

// Dibaca siapa saja yang membuka undangan: jangan sertakan alamat IP dan status kehadiran
const PUBLIC_COLUMNS = 'GUEST_ID, GUEST_NAME, MESSAGE, CREATED_AT';
const STATUSES = ['ATTENDING', 'NOT_ATTENDING', 'MAYBE'];

export async function GET(_req: NextRequest, { params }: Context) {
  const { data, error } = await getAdminClient()
    .from('GUEST_BOOK')
    .select(PUBLIC_COLUMNS)
    .eq('INVITATION_ID', (await params).invitationId)
    .order('CREATED_AT', { ascending: false })
    .limit(300);
  if (error) {
    console.error('Error loading guest book:', error);
    return fail('Ucapan gagal dimuat', 500);
  }
  return NextResponse.json({ data: transformKeys(data.filter((row) => row.MESSAGE).reverse()) });
}

export async function POST(req: NextRequest, { params }: Context) {
  const body = await req.json().catch(() => null);
  const guestName = toText(body?.guestName, 100);
  const status = body?.attendanceStatus;
  if (!guestName) return fail('Nama tamu wajib diisi', 400);
  if (!STATUSES.includes(status)) return fail('Pilih status kehadiran', 400);

  const count = Math.trunc(Number(body.guestCount)) || 1;
  const { data, error } = await getAdminClient()
    .from('GUEST_BOOK')
    .insert({
      INVITATION_ID: (await params).invitationId,
      GUEST_NAME: guestName,
      ATTENDANCE_STATUS: status,
      GUEST_COUNT: status === 'NOT_ATTENDING' ? 0 : Math.min(Math.max(count, 1), 20),
      MESSAGE: toText(body.message, 500) || null,
    })
    .select(PUBLIC_COLUMNS)
    .single();
  if (error) {
    console.error('Error saving guest book:', error);
    return fail('Jawaban gagal disimpan', 500);
  }
  return NextResponse.json({ data: transformKeys(data) });
}
