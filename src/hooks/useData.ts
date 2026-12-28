import useSWR, { mutate } from 'swr';
import {
  getProductInvitation,
  getDataInvitationUserByUserId,
  getGuestBook,
  getProductByName,
  getInvitation,
} from '@/models/invitations';
import supabase from '@/lib/supabase/client';
import { AllInvitationData, Product, GuestBook } from '@/types/interface';
import type { Guest } from '@/types/guest';
import type { PlanItem } from '@/types/plan';
import { requestJson } from '@/lib/requestJson';

export function useProducts() {
  return useSWR<Product[]>('products', async () => (await getProductInvitation()).filter((p: Product) => p.isActive && !p.isDeleted), {
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  });
}

export function useUserInvitations(userId: string | undefined) {
  return useSWR<AllInvitationData[]>(
    userId ? ['user-invitations', userId] : null,
    () => getDataInvitationUserByUserId(userId!) as unknown as Promise<AllInvitationData[]>,
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000,
    }
  );
}

export interface SharedInvitation {
  invitationId: string;
  title: string;
  themeName: string;
}

/** Undangan orang lain yang boleh diedit akun ini */
export function useSharedInvitations(userId: string | undefined) {
  return useSWR<SharedInvitation[]>(userId ? ['shared-invitations', userId] : null, async () => {
    const res = await fetch('/api/invitation/shared');
    if (!res.ok) throw new Error('Undangan yang dibagikan gagal dimuat.');
    return (await res.json()).data;
  });
}

/** Daftar tamu satu undangan; dipakai bersama oleh kartu undangan dan halaman Tamu */
export function useGuests(invitationId: string | undefined, refreshInterval = 0) {
  return useSWR<Guest[], Error>(
    invitationId ? ['guests', invitationId] : null,
    async () => {
      const res = await fetch(`/api/guests?invitationId=${invitationId}`);
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error || 'Daftar tamu gagal dimuat.');
      return result.data;
    },
    { refreshInterval }
  );
}

/** Tugas, anggaran, dan susunan acara satu undangan */
export function usePlan(invitationId: string | undefined) {
  return useSWR<PlanItem[], Error>(invitationId ? ['plan', invitationId] : null, async () =>
    (await requestJson<{ data: PlanItem[] }>(`/api/planner?invitationId=${invitationId}`)).data
  );
}

export function useGuestBook(invitationId: string | undefined) {
  return useSWR(
    invitationId ? ['guest-book', invitationId] : null,
    () => getGuestBook(invitationId!),
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000,
    }
  );
}

export function useProductByName(productName: string | undefined) {
  return useSWR(
    productName ? ['product-by-name', productName] : null,
    () => getProductByName(productName!),
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
    }
  );
}

export function useCurrentUser() {
  return useSWR('current-user', async () => {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error || !session) return null;
    return session.user;
  }, {
    revalidateOnFocus: false,
    dedupingInterval: 300000,
  });
}

export function useInvitations(userId: string | undefined) {
  return useSWR(
    userId ? ['invitations', userId] : null,
    () => getInvitation(userId!),
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000,
    }
  );
}

// ============================================
// Favorites Hooks
// ============================================

async function fetchFavorites(userId: string): Promise<Product[]> {
  const res = await fetch(`/api/favorites?userId=${userId}`);
  if (!res.ok) throw new Error('Failed to fetch favorites');
  const result = await res.json();
  return result.data || [];
}

export function useFavorites(userId: string | undefined) {
  return useSWR<Product[]>(
    userId ? ['favorites', userId] : null,
    () => fetchFavorites(userId!),
    {
      revalidateOnFocus: false,
      dedupingInterval: 30000,
    }
  );
}

export async function toggleFavoriteProduct(userId: string, productId: string, isFavorite: boolean): Promise<boolean> {
  const res = await fetch('/api/favorites', {
    method: isFavorite ? 'DELETE' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId }),
  });

  if (!res.ok) throw new Error('Failed to toggle favorite');

  mutate(['favorites', userId]);
  return !isFavorite;
}

export function useFavoriteCount(userId: string | undefined) {
  const { data: favorites } = useFavorites(userId);
  return favorites ? favorites.length : 0;
}
