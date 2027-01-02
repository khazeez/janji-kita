import useSWR, { mutate } from 'swr';
import {
  getProductInvitation,
  getProductByName,
} from '@/models/invitations';
import supabase from '@/lib/supabase/client';
import { AllInvitationData, Product, GuestBook } from '@/types/interface';
import type { Guest } from '@/types/guest';
import type { PlanItem } from '@/types/plan';
import { requestJson } from '@/lib/requestJson';
import type { Hak } from '@/lib/tingkat';

export function useProducts() {
  return useSWR<Product[]>('products', async () => (await getProductInvitation()).filter((p: Product) => p.isActive && !p.isDeleted), {
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  });
}

export function useUserInvitations(userId: string | undefined) {
  return useSWR<AllInvitationData[]>(
    userId ? ['user-invitations', userId] : null,
    async () => (await requestJson<{ data: AllInvitationData[] }>('/api/invitation')).data,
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
  return useSWR<GuestBook[], Error>(
    invitationId ? ['guest-book', invitationId] : null,
    async () => (await requestJson<{ data: GuestBook[] }>(`/api/guest-book?invitationId=${invitationId}`)).data,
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

export interface Akun extends Hak {
  riwayat: { entryId: string; delta: number; source: 'free' | 'paid'; reason: 'signup' | 'purchase' | 'publish' | 'bonus' | 'refund'; invitationId: string | null; createdAt: string }[];
  toko: { itemId: string; kind: 'credit' | 'renewal'; quantity: number; price: number }[];
}
/** Template yang dimiliki, tingkat aset, dan saldo kredit */
export const useAkun = (masuk = true) => useSWR<Akun, Error>(masuk ? 'akun' : null, async () => (await requestJson<{ data: Akun }>('/api/akun')).data, { revalidateOnFocus: false, dedupingInterval: 15000 });
export const segarkanAkun = () => mutate('akun');

export interface FotoPustaka { id: string; src: string; nama: string; lebar: number; tinggi: number; ukuran: number; dibuat: string }
export const usePustaka = () => useSWR<FotoPustaka[], Error>('pustaka', async () => (await requestJson<{ data: FotoPustaka[] }>('/api/media')).data, { revalidateOnFocus: false });
export const ubahPustaka = (ubah: (lama: FotoPustaka[]) => FotoPustaka[]) => mutate<FotoPustaka[]>('pustaka', (lama) => ubah(lama || []), { revalidate: false });

// ============================================
// Favorites Hooks
// ============================================

type Favorite = { FAVORITE_ID: string; PRODUCT: { PRODUCT_ID: string } | null };

async function fetchFavorites(): Promise<Favorite[]> {
  const res = await fetch('/api/favorites');
  if (!res.ok) throw new Error('Failed to fetch favorites');
  const result = await res.json();
  return result.data || [];
}

export function useFavorites(userId: string | undefined) {
  return useSWR<Favorite[]>(
    userId ? ['favorites', userId] : null,
    fetchFavorites,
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

  await mutate(['favorites', userId]);
  return !isFavorite;
}

export function useFavoriteCount(userId: string | undefined) {
  const { data: favorites } = useFavorites(userId);
  return favorites ? favorites.length : 0;
}
