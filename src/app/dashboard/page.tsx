'use client';
import { Loader2 } from 'lucide-react';
import Invitation from '@/components/layout/dashboard-ui/Invitation';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { useCurrentUser, useSharedInvitations, useUserInvitations } from '@/hooks/useData';

export default function Invitations() {
  const { data: user, isLoading: loadingUser } = useCurrentUser();
  const { data: invitations, error, isLoading, isValidating, mutate } = useUserInvitations(user?.id);

  // Kalau gagal dimuat, undangan sendiri tetap tampil
  const { data: shared = [], isLoading: loadingShared } = useSharedInvitations(user?.id);

  if (loadingUser || isLoading || loadingShared) {
    return <Loader2 aria-label='Memuat undangan' className='w-8 h-8 mx-auto my-32 text-pink-500 animate-spin' />;
  }
  // null berarti query gagal; jangan disamakan dengan "belum punya undangan"
  if (error || !invitations) {
    return <LoadError message='Undangan gagal dimuat.' busy={isValidating} onRetry={() => mutate()} />;
  }
  return <Invitation data={invitations} shared={shared} />;
}
