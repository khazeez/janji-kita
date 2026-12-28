'use client';
import { useState, useEffect } from 'react';
import { ArrowLeft, Heart, Loader2, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import LoadError from './LoadError';
import { useRouter } from 'next/navigation';
import { useCurrentUser } from '@/hooks/useData';
import { mutate } from 'swr';
interface FavoriteProduct {
  PRODUCT_ID: string;
  PRODUCT_NAME: string;
  COVER_IMAGE: string;
  SEGMENTATION: string;
  TIER: string;
  BASE_PRICE_NO_PHOTO: number;
  PRODUCT_TYPE: string;
  IS_PROMO: boolean;
  PROMO_PRICE_NO_PHOTO: number;
}

interface FavoriteItem {
  FAVORITE_ID: string;
  CREATED_AT: string;
  PRODUCT: FavoriteProduct;
}

export default function Saved() {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadFavorites();
  }, []);

  async function loadFavorites() {
    setLoading(true);
    setFailed(false);
    try {
      const res = await fetch('/api/favorites');
      if (res.status === 401) {
        router.push('/sign-in');
        return;
      }
      if (!res.ok) throw new Error(`Favorit gagal dimuat (${res.status})`);
      const result = await res.json();
      if (result.data) {
        setFavorites(result.data);
      }
    } catch (error) {
      console.error('Failed to load favorites:', error);
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  const handleRemove = async (productId: string) => {
    setRemovingId(productId);
    try {
      const res = await fetch('/api/favorites', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId }),
      });
      if (res.ok) {
        setFavorites((prev) => prev.filter((f) => f.PRODUCT.PRODUCT_ID !== productId));
        if (user) {
          mutate(['favorites', user.id]);
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        console.error('Gagal hapus favorite:', errData.error || res.status);
        toast.error('Favorit gagal dihapus. Silakan coba lagi.');
      }
    } catch (error) {
      console.error('Failed to remove favorite:', error);
      toast.error('Favorit gagal dihapus. Silakan coba lagi.');
    } finally {
      setRemovingId(null);
    }
  };

  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case 'Platinum': return 'bg-gradient-to-r from-slate-300 to-slate-500 text-white';
      case 'Gold': return 'bg-gradient-to-r from-amber-400 to-yellow-600 text-white';
      case 'Silver': return 'bg-gradient-to-r from-gray-300 to-gray-400 text-gray-900';
      case 'Bronze': return 'bg-gradient-to-r from-orange-400 to-amber-600 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-[300px] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-pink-500 animate-spin" />
      </div>
    );
  }

  if (failed) return <LoadError message='Favorit gagal dimuat.' onRetry={loadFavorites} />;

  if (favorites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Heart className="w-16 h-16 text-gray-600 mb-4" />
        <h2 className="text-xl font-bold text-white mb-2 text-center px-4">
          Belum ada tema favorit
        </h2>
        <p className="text-sm text-gray-400 mb-6 text-center px-4">
          Ketuk ikon hati di halaman Tema untuk menyimpannya di sini.
        </p>
        <Link href='/dashboard/catalogue' className='flex items-center min-h-11 px-6 rounded-xl bg-pink-600 hover:bg-pink-500 text-sm font-semibold transition-colors'>
          Lihat tema
        </Link>
      </div>
    );
  }

  return (
    <div className='space-y-4 md:space-y-6'>
      <div className='flex items-center gap-2'>
        <Link href='/dashboard/catalogue' aria-label='Kembali ke Tema' className='flex items-center justify-center w-11 h-11 -ml-2 rounded-xl hover:bg-gray-800'>
          <ArrowLeft size={20} />
        </Link>
        <h1 className='text-xl lg:text-2xl font-bold'>Tema favorit ({favorites.length})</h1>
      </div>

      <div className='grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6'>
        {favorites.map((fav) => {
          const p = fav.PRODUCT;
          return (
            <div
              key={fav.FAVORITE_ID}
              className='bg-gray-800 rounded-xl overflow-hidden border border-gray-700 hover:border-pink-500 transition-colors'
            >
              <div className='relative aspect-[4/3] bg-gradient-to-br from-pink-500/20 to-purple-600/20 overflow-hidden'>
                {p.COVER_IMAGE ? (
                  <img
                    src={p.COVER_IMAGE}
                    alt={p.PRODUCT_NAME}
                    loading='lazy'
                    decoding='async'
                    className='w-full h-full object-cover'
                  />
                ) : (
                  <div className='w-full h-full flex items-center justify-center'>
                    <Heart className='w-12 h-12 md:w-16 md:h-16 text-pink-500/30' />
                  </div>
                )}

                <div className='absolute top-2 left-2 md:top-3 md:left-3'>
                  <span className={`${getSegmentColor(p.SEGMENTATION)} text-xs font-bold px-2.5 py-1 rounded-lg shadow-lg uppercase tracking-wider`}>
                    {p.SEGMENTATION}
                  </span>
                </div>

              </div>

              <div className='p-3 md:p-4'>
                <h3 className='text-base md:text-lg font-bold text-white mb-1 md:mb-2 line-clamp-1'>
                  {p.PRODUCT_NAME}
                </h3>
                <p className='text-sm md:text-base font-bold text-pink-400'>
                  {formatPrice(p.BASE_PRICE_NO_PHOTO)}
                </p>
                <div className='mt-3 flex gap-2'>
                  <Link
                    href={`/dashboard/catalogue/${encodeURIComponent(p.PRODUCT_NAME)}`}
                    className='flex flex-1 items-center justify-center min-h-11 px-3 rounded-xl bg-pink-600 hover:bg-pink-500 text-sm font-semibold transition-colors'
                  >
                    Lihat tema
                  </Link>
                  <button
                    onClick={() => handleRemove(p.PRODUCT_ID)}
                    disabled={removingId === p.PRODUCT_ID}
                    aria-label={`Hapus ${p.PRODUCT_NAME} dari favorit`}
                    title='Hapus dari favorit'
                    className='flex items-center justify-center w-11 h-11 flex-shrink-0 rounded-xl bg-gray-700 hover:bg-gray-600 text-red-400 disabled:opacity-50'
                  >
                    {removingId === p.PRODUCT_ID ? <Loader2 size={16} className='animate-spin' /> : <Trash2 size={16} />}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
