'use client';
import { Loader2 } from 'lucide-react';
import Invitation from '@/components/layout/dashboard-ui/Invitation';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { useUserInvitations, useCurrentUser } from '@/hooks/useData';

export default function Invitations() {
  const { data: user, isLoading: loadingUser } = useCurrentUser();
  const { data: invitations, error, isLoading, isValidating, mutate } = useUserInvitations(user?.id);

  if (loadingUser || isLoading) {
    return <Loader2 aria-label='Memuat undangan' className='w-8 h-8 mx-auto my-32 text-pink-500 animate-spin' />;
  }
  // null berarti query gagal; jangan disamakan dengan "belum punya undangan"
  if (error || !invitations) {
    return <LoadError message='Undangan gagal dimuat.' busy={isValidating} onRetry={() => mutate()} />;
  }
  return <Invitation data={invitations} />;
}
