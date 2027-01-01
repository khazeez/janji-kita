import Link from 'next/link';
import { appFont } from '@/lib/siteFont';
import { notFound, redirect } from 'next/navigation';
import InvitationCustomer from '@/components/layout/dashboard-ui/InvitationCustomer';
import { getInvitationRole } from '@/lib/guests';
import { getDataInvitationUserById } from '@/models/invitationDetail';

interface PageProps {
  params: Promise<{ invitationId: string }>;
  searchParams: Promise<{ baru?: string }>;
}

export default async function InvitationEditorPage({ params, searchParams }: PageProps) {
  const [{ invitationId }, { baru }] = await Promise.all([params, searchParams]);
  const [{ user, role }, data] = await Promise.all([getInvitationRole(invitationId), getDataInvitationUserById(invitationId)]);
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(`/invitation/${invitationId}/preview`)}`);
  if (!data) notFound();
  if (!role) {
    return (
      <div className={`${appFont} flex min-h-dvh flex-col items-center justify-center gap-5 bg-gray-900 px-6 text-center text-white`}>
        <p className='text-xl font-bold'>Kamu belum bisa mengedit undangan ini</p>
        <p className='max-w-sm text-gray-300'>
          Kamu masuk sebagai {user.email}. Minta pemilik undangan mengundang email itu, atau masuk dengan akun lain.
        </p>
        <Link href='/dashboard' className='rounded-xl bg-pink-600 px-6 py-3 font-semibold hover:bg-pink-500'>Kembali ke dashboard</Link>
      </div>
    );
  }
  return <InvitationCustomer data={data} isNew={baru === '1'} isOwner={role === 'owner'} />;
}
