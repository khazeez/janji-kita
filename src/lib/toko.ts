import { unstable_cache } from 'next/cache';
import { getAdminClient } from '@/lib/supabase/admin';

export interface BarangToko { kind: 'credit' | 'renewal'; quantity: number; price: number }
const muat = unstable_cache(async (): Promise<BarangToko[]> => {
  const { data, error } = await getAdminClient().from('SHOP_ITEM').select('KIND, QUANTITY, PRICE').eq('IS_ACTIVE', true).not('PRICE', 'is', null).order('QUANTITY');
  if (error) throw new Error(error.message);
  return data.map((b) => ({ kind: b.KIND, quantity: b.QUANTITY, price: Number(b.PRICE) }));
}, ['toko-publik'], { revalidate: 600 });

/** Kredit dan perpanjangan yang sedang dijual, untuk halaman publik. Kosong kalau belum ada harganya. */
export const getTokoPublik = () => muat().catch((): BarangToko[] => []);
