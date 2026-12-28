'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Heart, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import ThemePreview from '@/components/invitation/ThemePreview';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { toggleFavoriteProduct, useCurrentUser, useFavorites, useProducts } from '@/hooks/useData';
import { demoInvitation } from '@/lib/demoInvitation';
import { CATEGORY_INFO, EVENT_CATEGORIES, type EventCategory } from '@/lib/eventCategory';
import { formatPrice } from '@/lib/price';

const INCLUDED = [
  'Daftar tamu, konfirmasi hadir, dan check-in QR',
  'Link undangan sendiri untuk tiap tamu',
  'Hitung mundur, peta, dan musik latar',
  'Info hadiah: alamat, rekening, dan e-wallet',
  'Aktif 6 bulan sejak diaktifkan',
];

function decode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Halaman satu tema, dipakai katalog publik dan dashboard. `backTo` = halaman daftar temanya. */
export default function ThemeDetail({ productName, backTo }: { productName: string; backTo: string }) {
  const { data: products, isLoading, isValidating, mutate } = useProducts();
  const { data: user } = useCurrentUser();
  const { data: favorites = [] } = useFavorites(user?.id);
  const [category, setCategory] = useState<EventCategory | null>(null); // null = pengguna belum memilih
  const [fromCover, setFromCover] = useState(false);
  const [togglingFavorite, setTogglingFavorite] = useState(false);

  const theme = products?.find((p) => p.productName === decode(productName));
  const shown = category || 'wedding';
  const demo = useMemo(() => (theme ? demoInvitation(theme, shown) : null), [theme, shown]);

  if (isLoading) {
    return <Loader2 aria-label='Memuat tema' className='mx-auto my-32 h-8 w-8 animate-spin text-pink-500' />;
  }
  if (!products) return <LoadError message='Tema gagal dimuat.' busy={isValidating} onRetry={() => mutate()} />;
  if (!theme || !demo) {
    return (
      <div className='py-24 text-center'>
        <p className='font-medium text-gray-200'>Tema ini tidak ditemukan.</p>
        <Link href={backTo} className='mt-5 inline-flex min-h-11 items-center rounded-xl bg-pink-600 px-6 text-sm font-semibold hover:bg-pink-500'>
          Lihat semua tema
        </Link>
      </div>
    );
  }

  const isFavorite = favorites.some((f: any) => (f.PRODUCT?.PRODUCT_ID || f.productId) === theme.productId);
  const toggleFavorite = async () => {
    setTogglingFavorite(true);
    try {
      await toggleFavoriteProduct(user!.id, theme.productId, isFavorite);
    } catch {
      toast.error('Favorit gagal disimpan. Silakan coba lagi.');
    } finally {
      setTogglingFavorite(false);
    }
  };

  // Jenis acara yang sudah dipilih di sini tidak ditanyakan lagi
  const createUrl = `/create?${new URLSearchParams({ theme: theme.productId, ...(category ? { category, step: 'data' } : {}) })}`;

  return (
    <div className='mx-auto max-w-5xl text-white'>
      <div className='mb-4 flex items-center justify-between'>
        <Link href={backTo} className='flex min-h-11 items-center gap-2 text-sm text-gray-300 hover:text-white'>
          <ArrowLeft size={18} /> Semua tema
        </Link>
        {user && (
          <button
            onClick={toggleFavorite}
            disabled={togglingFavorite}
            aria-pressed={isFavorite}
            className='flex min-h-11 items-center gap-2 rounded-xl border border-gray-600 px-4 text-sm font-semibold hover:border-pink-500 disabled:opacity-60'
          >
            <Heart size={18} className={`text-pink-400 ${isFavorite ? 'fill-current' : ''}`} /> Favorit
          </button>
        )}
      </div>

      <div className='grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_1fr]'>
        <div>
          <h1 className='text-3xl font-bold'>{theme.productName}</h1>
          {theme.description && <p className='mt-2 text-gray-300'>{theme.description}</p>}

          <h2 id='contoh-acara' className='mb-3 mt-6 font-semibold'>Lihat contoh untuk acara</h2>
          <div role='group' aria-labelledby='contoh-acara' className='flex flex-wrap gap-2'>
            {EVENT_CATEGORIES.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                aria-pressed={shown === item}
                className={`min-h-11 rounded-xl border px-4 text-sm font-medium transition-colors ${
                  shown === item ? 'border-pink-500 bg-pink-500/15 text-white' : 'border-gray-600 text-gray-300 hover:border-gray-400'
                }`}
              >
                {CATEGORY_INFO[item].label}
              </button>
            ))}
          </div>
        </div>

        <div className='lg:row-span-2'>
          <div className='h-[560px] lg:h-[700px]'>
            <ThemePreview key={shown} data={demo} startOpen={!fromCover} />
          </div>
          <button
            onClick={() => setFromCover(!fromCover)}
            className='mx-auto mt-3 block min-h-11 rounded-full border border-gray-600 px-5 text-sm font-medium hover:border-gray-400'
          >
            {fromCover ? 'Lihat isi' : 'Lihat pembuka'}
          </button>
        </div>

        <div>
          <h2 className='mb-3 font-semibold'>Yang Anda dapat</h2>
          <ul className='space-y-3 text-gray-300'>
            {INCLUDED.map((item) => (
              <li key={item} className='flex gap-3'>
                <Check size={20} className='mt-0.5 flex-shrink-0 text-green-400' aria-hidden='true' /> {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className='sticky bottom-0 z-30 -mx-4 mt-8 border-t border-gray-700 bg-gray-900 px-4 py-4 lg:mx-0 lg:px-0'>
        <div className='flex items-center justify-between gap-4'>
          <div>
            <p className='text-xl font-bold'>{formatPrice(theme.basePriceNoPhoto)}</p>
            <p className='text-sm text-gray-400'>
              {theme.basePriceWithPhoto ? `Dengan foto ${formatPrice(theme.basePriceWithPhoto)}. ` : ''}
              Bayar saat diaktifkan.
            </p>
          </div>
          <Link
            href={createUrl}
            className='flex min-h-12 flex-shrink-0 items-center rounded-xl bg-pink-600 px-6 font-semibold transition-colors hover:bg-pink-500'
          >
            Pakai tema ini
          </Link>
        </div>
      </div>
    </div>
  );
}
