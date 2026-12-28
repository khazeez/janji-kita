import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { transformKeys } from '@/lib/utils';
import { fail, getInvitationIdByGreetingKey } from '@/lib/guests';

/** Tamu yang terakhir datang, untuk layar sapa. Hanya nama dan jam datang. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ key: string }> }) {
  try {
    const invitationId = await getInvitationIdByGreetingKey((await params).key);
    if (!invitationId) return fail('Link layar sapa tidak berlaku', 404);

    const { data, error } = await getAdminClient()
      .from('INVITATION_GUEST')
      .select('GUEST_ID, GUEST_NAME, CHECKED_IN_AT')
      .eq('INVITATION_ID', invitationId)
      .not('CHECKED_IN_AT', 'is', null)
      .order('CHECKED_IN_AT', { ascending: false })
      .limit(10);
    if (error) throw new Error(error.message);
    return NextResponse.json({ data: transformKeys(data) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('Error loading greeting screen:', error);
    return fail('Gagal memuat tamu yang datang', 500);
  }
}
