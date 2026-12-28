'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Heart, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import ThemeBrowser from '@/components/catalogue/ThemeBrowser';
import { toggleFavoriteProduct, useCurrentUser, useFavorites } from '@/hooks/useData';

export default function DashboardCatalogue() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const { data: favorites = [] } = useFavorites(user?.id);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const favoriteIds = new Set(favorites.map((f: any) => f.PRODUCT?.PRODUCT_ID || f.productId).filter(Boolean));

  const toggle = async (productId: string) => {
    if (!user) {
      router.push('/sign-in');
      return;
    }
    if (togglingId) return;
    setTogglingId(productId);
    try {
      await toggleFavoriteProduct(user.id, productId, favoriteIds.has(productId));
    } catch {
      toast.error('Favorit gagal disimpan. Silakan coba lagi.');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className='space-y-6 text-white'>
      <div className='flex items-start justify-between gap-4'>
        <div>
          <h1 className='text-xl font-bold lg:text-2xl'>Pilih tema</h1>
          <p className='mt-1 text-sm text-gray-400'>Buka tema untuk melihat contohnya di acara Anda.</p>
        </div>
        <Link
          href='/dashboard/favorite'
          className='flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-gray-700 px-4 text-sm font-semibold transition-colors hover:border-gray-500'
        >
          <Heart className='h-4 w-4 text-pink-400' /> Favorit ({favorites.length})
        </Link>
      </div>

      <ThemeBrowser
        basePath='/dashboard/catalogue'
        action={({ productId, productName }) => {
          const favorite = favoriteIds.has(productId);
          return (
            <button
              type='button'
              onClick={() => toggle(productId)}
              disabled={togglingId === productId}
              aria-label={`${favorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}: ${productName}`}
              className={`flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors ${favorite ? 'bg-pink-600' : 'bg-gray-900/70 hover:bg-pink-600'}`}
            >
              {togglingId === productId ? <Loader2 size={18} className='animate-spin' /> : <Heart size={18} className={favorite ? 'fill-current' : ''} />}
            </button>
          );
        }}
      />
    </div>
  );
}
