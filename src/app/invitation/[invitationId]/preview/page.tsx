import Link from 'next/link';
import { appFont } from '@/lib/appFont';
import { notFound, redirect } from 'next/navigation';
import { getInvitationRole } from '@/lib/guests';
import BukaStudio from '@/components/studio/BukaStudio';
import { hakDesain } from '@/lib/hak';
import { invitationState } from '@/lib/invitationState';
import { getUntukTerbit } from '@/models/invitationDetail';

interface PageProps {
  params: Promise<{ invitationId: string }>;
}

export default async function InvitationEditorPage({ params }: PageProps) {
  const { invitationId } = await params;
  const [{ user, role }, undangan] = await Promise.all([getInvitationRole(invitationId), getUntukTerbit(invitationId).catch(() => null)]);
  const data = undangan?.data;
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(`/invitation/${invitationId}/preview`)}`);
  if (!undangan || !data) notFound();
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
  // Undangan aktif yang baru pertama masuk kanvas: tampilan lamanya dibekukan untuk tamu begitu ada yang diubah
  const pindah = !data.invitationDocument?.draft && invitationState(data) !== 'draft';
  const terbit = { punyaSalinan: undangan.punyaSalinan || pindah, berubah: undangan.berubah };
  return <BukaStudio data={data} isOwner={role === 'owner'} tingkat={(await hakDesain(invitationId)).tingkat} terbit={terbit} />;
}
