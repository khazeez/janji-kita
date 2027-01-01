import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { denyUnlessOwner, fail } from '@/lib/guests';
import { transformKeys } from '@/lib/utils';

const PAGE = 1000; // batas baris per permintaan di Supabase

/** Semua jawaban tamu beserta kehadirannya, hanya untuk pemilik undangan */
export async function GET(req: NextRequest) {
  const invitationId = req.nextUrl.searchParams.get('invitationId');
  const denied = await denyUnlessOwner(invitationId);
  if (denied) return denied;

  const rows: unknown[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await getAdminClient()
      .from('GUEST_BOOK')
      .select('GUEST_ID, INVITATION_ID, GUEST_NAME, ATTENDANCE_STATUS, GUEST_COUNT, MESSAGE, CREATED_AT')
      .eq('INVITATION_ID', invitationId)
      .order('CREATED_AT')
      .order('GUEST_ID')
      .range(from, from + PAGE - 1);
    if (error) {
      console.error('Error loading guest book:', error);
      return fail('Ucapan gagal dimuat.', 500);
    }
    rows.push(...data);
    if (data.length < PAGE) break;
  }
  return NextResponse.json({ data: transformKeys(rows) });
}
