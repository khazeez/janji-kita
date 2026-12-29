'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Heart, Loader2, Maximize2 } from 'lucide-react';
import { toast } from 'sonner';
import ThemePreview from '@/components/invitation/ThemePreview';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { toggleFavoriteProduct, useCurrentUser, useFavorites, useProducts } from '@/hooks/useData';
import { demoInvitation } from '@/lib/demoInvitation';
import { CATEGORY_INFO, EVENT_CATEGORIES, type EventCategory } from '@/lib/eventCategory';
import ThemeCard from './ThemeCard';
import ThemeCover from './ThemeCover';
import { formatPrice } from '@/lib/price';

const INCLUDED = [
  'Daftar tamu, konfirmasi hadir, dan check-in QR',
  'Link undangan sendiri untuk tiap tamu',
  'Hitung mundur, peta, dan musik latar',
  'Info kado: alamat, rekening, dan e-wallet',
  'Aktif 6 bulan sejak diaktifkan',
];

const LIGHT = {
  text: 'text-(--tinta)', muted: 'text-(--redup)', border: 'coret bg-(--lembar)',
  on: 'coret bg-(--tinta) text-(--kertas)', check: 'text-pink-600', bar: 'border-(--tinta)/40 bg-(--kertas)',
};
const DARK = {
  text: 'text-white', muted: 'text-gray-300', border: 'border-gray-600 hover:border-gray-400',
  on: 'border-pink-500 bg-pink-500/15 text-white', check: 'text-green-400', bar: 'border-gray-700 bg-gray-900',
};

function decode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Halaman satu tema, dipakai katalog publik dan dashboard. `backTo` = halaman daftar temanya. */
export default function ThemeDetail({ productName, backTo, light = false, initialCategory = null }: { productName: string; backTo: string; light?: boolean; initialCategory?: EventCategory | null }) {
  const { data: products, isLoading, isValidating, mutate } = useProducts();
  const { data: user } = useCurrentUser();
  const { data: favorites = [] } = useFavorites(user?.id);
  const [category, setCategory] = useState<EventCategory | null>(initialCategory); // null = pengguna belum memilih
  const [togglingFavorite, setTogglingFavorite] = useState(false);

  // Undangan contohnya memakai jam sekarang, jadi baru dipasang di browser
  const inBrowser = useSyncExternalStore(() => () => {}, () => true, () => false);

  const tone = light ? LIGHT : DARK;

  const theme = products?.find((p) => p.productName === decode(productName));
  const shown = category || 'wedding';
  const demo = useMemo(() => (theme ? demoInvitation(theme, shown) : null), [theme, shown]);

  if (isLoading && !products) {
    return <Loader2 aria-label='Memuat tema' className='mx-auto my-32 h-8 w-8 animate-spin text-pink-500' />;
  }
  if (!products) return <LoadError light={light} message='Tema gagal dimuat.' busy={isValidating} onRetry={() => mutate()} />;
  if (!theme || !demo) {
    return (
      <div className='py-24 text-center'>
        <p className={`font-medium ${tone.text}`}>Tema ini tidak ditemukan.</p>
        <Link href={backTo} className='mt-5 inline-flex min-h-11 items-center rounded-xl bg-pink-600 px-6 text-sm font-semibold text-white hover:bg-pink-500'>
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

  const fullUrl = `/contoh/${encodeURIComponent(theme.productName)}?${new URLSearchParams({ acara: shown, ...(light ? {} : { dari: 'dashboard' }) })}`;

  const similar = products.filter((p) => p.segmentation === theme.segmentation && p.productId !== theme.productId).slice(0, 4);
  const buy = (
    <div className='flex items-center justify-between gap-4'>
      <div>
        <p className='judul text-2xl font-bold'>{formatPrice(theme.basePriceNoPhoto)}</p>
        <p className={`text-sm ${tone.muted}`}>
          {theme.basePriceWithPhoto ? `Dengan foto ${formatPrice(theme.basePriceWithPhoto)}. ` : ''}
          Bayar saat siap disebar.
        </p>
      </div>
      <Link
        href={createUrl}
        className='flex min-h-12 flex-shrink-0 items-center rounded-xl tombol bg-pink-600 px-6 font-semibold text-white transition-colors hover:bg-pink-700'
      >
        Pakai tema ini
      </Link>
    </div>
  );

  return (
    <div className={`mx-auto max-w-5xl ${tone.text}`}>
      <div className='mb-4 flex items-center justify-between'>
        <Link href={backTo} className={`flex min-h-11 items-center gap-2 text-sm hover:underline ${tone.muted}`}>
          <ArrowLeft size={18} /> Semua tema
        </Link>
        {user && (
          <button
            onClick={toggleFavorite}
            disabled={togglingFavorite}
            aria-pressed={isFavorite}
            className={`flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold disabled:opacity-60 ${tone.border}`}
          >
            <Heart size={18} className={`text-pink-500 ${isFavorite ? 'fill-current' : ''}`} /> Favorit
          </button>
        )}
      </div>

      <div className='grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_1fr]'>
        <div>
          <h1 className='judul text-5xl font-bold tracking-tight sm:text-6xl'>{theme.productName}</h1>
          {theme.description && <p className={`mt-3 text-lg leading-relaxed ${tone.muted}`}>{theme.description}</p>}

          <div className={`mt-6 hidden border-y py-5 lg:block ${tone.bar}`}>{buy}</div>

          <h2 id='contoh-acara' className='mb-3 mt-6 font-semibold'>Coba untuk acara lain</h2>
          <div role='group' aria-labelledby='contoh-acara' className='flex flex-wrap gap-2'>
            {EVENT_CATEGORIES.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                aria-pressed={shown === item}
                className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors ${
                  shown === item ? tone.on : tone.border
                }`}
              >
                {CATEGORY_INFO[item].label}
              </button>
            ))}
          </div>
        </div>

        <div className='lg:row-span-2'>
          {/* Cukup sampulnya; isi lengkapnya dibuka satu layar penuh */}
          <div className={`relative h-[440px] transition-transform hover:scale-[1.02] lg:h-[560px] ${light ? '[&_[data-frame]]:shadow-none' : ''}`}>
            <div inert className='h-full'>
              {inBrowser
                ? <ThemePreview key={shown} data={demo} startOpen={false} />
                : <div className='mx-auto aspect-[366/746] h-[calc(100%-24px)] overflow-hidden rounded-[36px]'><ThemeCover src={theme.coverImage} name={theme.productName} /></div>}
            </div>
            <Link href={fullUrl} tabIndex={-1} aria-hidden='true' className='absolute inset-0' />
          </div>
          <Link
            href={fullUrl}
            className={`mx-auto mt-3 flex min-h-12 w-fit items-center gap-2 rounded-full border px-6 font-semibold ${tone.border}`}
          >
            <Maximize2 size={18} aria-hidden='true' /> Lihat undangan full
          </Link>
        </div>

        <div>
          <h2 className='mb-3 font-semibold'>Sudah termasuk</h2>
          <ul className={`space-y-3 ${tone.muted}`}>
            {INCLUDED.map((item) => (
              <li key={item} className='flex gap-3'>
                <Check size={20} className={`mt-0.5 flex-shrink-0 ${tone.check}`} aria-hidden='true' /> {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={`sticky bottom-0 z-30 -mx-4 mt-8 border-t px-4 py-4 lg:hidden ${tone.bar}`}>
        {buy}
      </div>

      {similar.length > 0 && (
        <section className='mt-16 lg:mt-24'>
          <h2 className='judul mb-6 text-3xl font-bold tracking-tight'>Yang senada dengan ini</h2>
          <ul className='grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4'>
            {similar.map((item) => <ThemeCard key={item.productId} theme={item} basePath={backTo} light={light} />)}
          </ul>
        </section>
      )}
    </div>
  );
}
