import { unstable_cache } from 'next/cache';
import { getProductInvitation } from '@/models/invitations';
import type { Product } from '@/types/interface';

const loadProducts = unstable_cache(
  async () => ((await getProductInvitation()) as Product[]).filter((p) => p.isActive && !p.isDeleted),
  ['tema-publik'],
  { revalidate: 600 }
);

/** Daftar tema untuk halaman yang dirender di server. null = gagal dimuat, browser akan mencoba lagi. */
export async function getPublicProducts(): Promise<Product[] | null> {
  try {
    return await loadProducts();
  } catch {
    return null;
  }
}
