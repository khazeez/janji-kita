import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import GreetingScreen from '@/components/greeting/GreetingScreen';
import { toCategory } from '@/lib/eventCategory';
import { getInvitationIdByGreetingKey } from '@/lib/guests';
import { invitationTitle } from '@/lib/invitation';
import { siteFont } from '@/lib/siteFont';
import { getAdminClient } from '@/lib/supabase/admin';
import { transformKeys } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Layar sapa - JanjiKita',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default async function GreetingPage({ params }: { params: Promise<{ key: string }> }) {
  const key = decodeURIComponent((await params).key);
  const invitationId = await getInvitationIdByGreetingKey(key);
  if (!invitationId) notFound();
  const { data, error } = await getAdminClient()
    .from('INVITATION')
    .select('INVITATION_URL, EVENT_CATEGORY, EVENT_TITLE, INVITATION_DATA_USER(GROOM_NICK_NAME, BRIDE_NICK_NAME)')
    .eq('INVITATION_ID', invitationId)
    .eq('IS_DELETED', false)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();

  const invitation = transformKeys(data);
  const user = invitation.invitationDataUser;
  return (
    <div className={siteFont}>
      <GreetingScreen
        greetingKey={key}
        title={invitationTitle({ ...invitation, invitationDataUser: Array.isArray(user) ? user[0] : user })}
        isWedding={toCategory(invitation.eventCategory) === 'wedding'}
      />
    </div>
  );
}
