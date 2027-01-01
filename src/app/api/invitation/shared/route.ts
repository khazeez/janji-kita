import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { fail, verifiedEmail } from '@/lib/guests';
import { invitationTitle } from '@/lib/invitation';
import { getDataInvitationUserById } from '@/models/invitationDetail';
import type { AllInvitationData } from '@/types/interface';

/** Undangan milik orang lain yang boleh diedit akun ini */
export async function GET() {
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) return fail('Sesi login habis. Silakan login ulang.', 401);
  const email = verifiedEmail(user);
  if (!email) return NextResponse.json({ data: [] });

  const { data, error } = await getAdminClient().from('INVITATION_COLLABORATOR').select('INVITATION_ID').eq('EMAIL', email);
  if (error) {
    console.error('Error loading shared invitations:', error);
    return fail('Undangan yang dibagikan gagal dimuat.', 500);
  }
  const invitations = await Promise.all(data.map((row) => getDataInvitationUserById(row.INVITATION_ID)));
  return NextResponse.json({
    data: (invitations as unknown as (AllInvitationData | null)[]).flatMap((invitation) => (invitation ? [{
      invitationId: invitation.invitationId,
      title: invitationTitle(invitation),
      themeName: invitation.product?.productName || '',
    }] : [])),
  });
}
