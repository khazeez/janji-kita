import { useCurrentUser, useUserInvitations } from '@/hooks/useData';

/** Semua desain akun ini */
export function useDesain() {
  const { data: user, isLoading: memuatAkun } = useCurrentUser();
  const daftar = useUserInvitations(user?.id);
  return { user, desain: daftar.data, memuat: memuatAkun || daftar.isLoading, gagal: !!daftar.error, ulang: () => daftar.mutate(), sibuk: daftar.isValidating };
}
