'use client';

import Link from 'next/link';
import { ArrowLeft, Heart, Loader2 } from 'lucide-react';
import FavoriteButton from '@/components/catalogue/FavoriteButton';
import ThemeCard from '@/components/catalogue/ThemeCard';
import { useCurrentUser, useFavorites, useProducts } from '@/hooks/useData';
import LoadError from './LoadError';
import { primaryButton, quietButton } from './styles';

export default function Saved() {
  const { data: user } = useCurrentUser();
  const favorites = useFavorites(user?.id);
  const products = useProducts();

  // Diurutkan dari yang terakhir disukai; tema yang sudah ditarik dari katalog tidak ikut tampil
  const themes = (favorites.data || []).flatMap((f) => (products.data || []).filter((p) => p.productId === f.PRODUCT?.PRODUCT_ID));
  const failed = favorites.error || products.error;

  return (
    <div className='space-y-6'>
      <div>
        <Link href='/dashboard/catalogue' className={`${quietButton} -ml-2 w-fit`}><ArrowLeft size={16} aria-hidden='true' /> Template</Link>
        <h1>Template favorit</h1>
      </div>
      {failed ? (
        <LoadError message='Favorit gagal dimuat.' busy={favorites.isValidating || products.isValidating} onRetry={() => { favorites.mutate(); products.mutate(); }} />
      ) : !favorites.data || !products.data ? (
        <Loader2 aria-label='Memuat favorit' className='mx-auto my-24 h-8 w-8 animate-spin text-pink-500' />
      ) : themes.length === 0 ? (
        <div className='py-12 text-center'>
          <Heart size={40} className='mx-auto text-pink-500' aria-hidden='true' />
          <p className='judul mt-4 text-3xl leading-tight'>Belum ada yang disimpan</p>
          <p className='mb-6 mt-2 text-sm text-gray-400'>Ketuk hati di template yang kamu suka untuk menyimpannya di sini.</p>
          <Link href='/dashboard/catalogue' className={`${primaryButton} mx-auto w-fit`}>Lihat template</Link>
        </div>
      ) : (
        <ul className='grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-7 lg:grid-cols-4'>
          {themes.map((theme) => (
            <ThemeCard key={theme.productId} theme={theme} basePath='/dashboard/catalogue' action={<FavoriteButton theme={theme} />} />
          ))}
        </ul>
      )}
    </div>
  );
}
