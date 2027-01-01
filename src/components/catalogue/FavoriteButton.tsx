'use client';

import { useState } from 'react';
import { Heart, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { toggleFavoriteProduct, useCurrentUser, useFavorites } from '@/hooks/useData';
import type { Product } from '@/types/interface';

/** Tombol hati di atas sampul tema */
export default function FavoriteButton({ theme }: { theme: Pick<Product, 'productId' | 'productName'> }) {
  const { data: user } = useCurrentUser();
  const { data: favorites = [] } = useFavorites(user?.id);
  const [busy, setBusy] = useState(false);
  const favorite = favorites.some((f) => f.PRODUCT?.PRODUCT_ID === theme.productId);

  const toggle = async () => {
    if (!user) return;
    setBusy(true);
    try {
      await toggleFavoriteProduct(user.id, theme.productId, favorite);
    } catch {
      toast.error('Favorit gagal disimpan. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type='button' onClick={toggle} disabled={busy} aria-pressed={favorite} aria-label={`Favorit: ${theme.productName}`}
      className={`flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors ${favorite ? 'bg-pink-600' : 'bg-gray-900/70 hover:bg-pink-600'}`}
    >
      {busy ? <Loader2 size={18} className='animate-spin' /> : <Heart size={18} className={favorite ? 'fill-current' : ''} />}
    </button>
  );
}
