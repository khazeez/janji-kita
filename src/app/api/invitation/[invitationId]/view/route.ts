import { NextResponse } from 'next/server';
import { getInvitationRole } from '@/lib/guests';
import { getAdminClient } from '@/lib/supabase/admin';

/** Mencatat undangan dibuka tamu. Pemilik dan editornya sendiri tidak dihitung. */
export async function POST(_req: Request, { params }: { params: Promise<{ invitationId: string }> }) {
  const { invitationId } = await params;
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(invitationId)) return new NextResponse(null, { status: 400 });
  const { role } = await getInvitationRole(invitationId);
  if (!role) {
    const { error } = await getAdminClient().rpc('count_invitation_view', { p_id: invitationId });
    if (error) console.error('Error counting view:', error);
  }
  return new NextResponse(null, { status: 204 });
}
