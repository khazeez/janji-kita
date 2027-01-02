'use client';

import { useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Heart, Loader2, Maximize2 } from 'lucide-react';
import { toast } from 'sonner';
import ThemePreview from '@/components/invitation/ThemePreview';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { toggleFavoriteProduct, useAkun, useCurrentUser, useFavorites, useProducts } from '@/hooks/useData';
import { usePayment } from '@/hooks/usePayment';
import { KEBIJAKAN } from '@/lib/kebijakan';
import { keTingkat, NAMA_TINGKAT } from '@/lib/tingkat';
import { statusTemplate } from './statusTemplate';
import { demoInvitation } from '@/lib/demoInvitation';
import { CATEGORY_INFO, EVENT_CATEGORIES, type EventCategory } from '@/lib/eventCategory';
import ThemeCard from './ThemeCard';
import ThemeCover from './ThemeCover';

function decode(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** Halaman satu tema, dipakai katalog publik dan dashboard. `backTo` = halaman daftar temanya. */
export default function ThemeDetail({ productName, backTo, publik = false, initialCategory = null }: { productName: string; backTo: string; /** Katalog untuk pengunjung, di luar dashboard */ publik?: boolean; initialCategory?: EventCategory | null }) {
  const { data: products, isLoading, isValidating, mutate } = useProducts();
  const { data: user } = useCurrentUser();
  const { data: favorites = [] } = useFavorites(user?.id);
  const [category, setCategory] = useState<EventCategory | null>(initialCategory); // null = pengguna belum memilih
  const [togglingFavorite, setTogglingFavorite] = useState(false);

  // Undangan contohnya memakai jam sekarang, jadi baru dipasang di browser
  const inBrowser = useSyncExternalStore(() => () => {}, () => true, () => false);

  const { data: akun } = useAkun(!!user);
  const { payingId, pay } = usePayment();

  const theme = products?.find((p) => p.productName === decode(productName));
  const shown = category || 'wedding';
  const demo = useMemo(() => (theme ? demoInvitation(theme, shown) : null), [theme, shown]);

  if (isLoading && !products) {
    return <Loader2 aria-label='Memuat tema' className='mx-auto my-32 h-8 w-8 animate-spin text-pink-500' />;
  }
  if (!products) return <LoadError message='Template gagal dimuat.' busy={isValidating} onRetry={() => mutate()} />;
  if (!theme || !demo) {
    return (
      <div className='py-24 text-center'>
        <p className='font-medium'>Template ini tidak ditemukan.</p>
        <Link href={backTo} className='mt-5 inline-flex min-h-11 items-center rounded-xl bg-pink-600 px-6 text-sm font-semibold text-white hover:bg-pink-500'>
          Lihat semua template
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

  const fullUrl = `/contoh/${encodeURIComponent(theme.productName)}?${new URLSearchParams({ acara: shown, ...(publik ? {} : { dari: 'dashboard' }) })}`;

  const similar = products.filter((p) => p.segmentation === theme.segmentation && p.productId !== theme.productId).slice(0, 4);
  const status = statusTemplate(theme, akun);
  const tingkat = NAMA_TINGKAT[keTingkat(theme.tier)];
  const tombol = 'flex min-h-12 flex-shrink-0 items-center justify-center gap-2 rounded-lg bg-pink-600 px-6 font-semibold text-white transition-colors hover:bg-pink-700 disabled:opacity-60';
  const buy = (
    <div className='flex items-center justify-between gap-4'>
      <div>
        <p className='judul text-2xl'>{status.label}</p>
        <p className='text-sm text-(--redup)'>{tingkat}{status.gratis ? '' : ', sekali beli'}</p>
      </div>
      {status.bisa ? <Link href={createUrl} className={tombol}>Pakai template</Link>
        : !status.harga ? <p className='max-w-44 text-right text-sm text-(--redup)'>Template ini belum bisa dibeli.</p>
          : user ? <button onClick={() => pay('template', theme.productId, status.harga)} disabled={payingId === theme.productId || !akun} className={tombol}>{payingId === theme.productId && <Loader2 size={18} className='animate-spin' aria-hidden='true' />} Beli template</button>
            : <Link href={`/sign-in?next=${encodeURIComponent(`/dashboard/catalogue/${encodeURIComponent(theme.productName)}`)}`} className={tombol}>Masuk untuk membeli</Link>}
    </div>
  );
  const isi = [
    status.gratis ? 'Gratis, untuk sebanyak apa pun desain' : 'Jadi milikmu, untuk sebanyak apa pun desain',
    status.gratis ? 'Semua bingkai, huruf, serta hiasan dan animasi Free' : `Semua hiasan dan animasi sampai ${tingkat}, di desain mana pun`,
    'Setiap elemen bebas dipindah, diubah, dan dihapus',
    `1 kredit untuk mengaktifkan undangan selama ${KEBIJAKAN.bulanTerbit} bulan`,
  ];

  return (
    <div className='mx-auto max-w-6xl text-(--tinta)'>
      <div className='mb-4 flex items-center justify-between'>
        <Link href={backTo} className='flex min-h-11 items-center gap-2 text-sm text-(--redup) hover:underline'>
          <ArrowLeft size={18} /> Semua template
        </Link>
        {user && (
          <button
            onClick={toggleFavorite}
            disabled={togglingFavorite}
            aria-pressed={isFavorite}
            className='flex min-h-11 items-center gap-2 px-2 text-sm font-semibold disabled:opacity-60'
          >
            <Heart size={18} className={`text-pink-500 ${isFavorite ? 'fill-current' : ''}`} /> Favorit
          </button>
        )}
      </div>

      <div className='grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:grid-rows-[auto_1fr]'>
        <div>
          <h1 className='judul text-4xl leading-tight sm:text-5xl'>{theme.productName}</h1>
          {theme.description && <p className='mt-3 text-lg leading-relaxed text-(--redup)'>{theme.description}</p>}

          <div className='mt-6 hidden border-y border-(--garis) py-5 lg:block'>{buy}</div>

          <h2 id='contoh-acara' className='mb-3 mt-6 font-semibold'>Lihat untuk acara lain</h2>
          <div role='group' aria-labelledby='contoh-acara' className='flex flex-wrap gap-x-5'>
            {EVENT_CATEGORIES.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                aria-pressed={shown === item}
                className={`min-h-11 border-b-2 px-1 text-sm font-medium ${shown === item ? 'border-pink-600' : 'border-transparent text-(--redup) hover:text-(--tinta)'}`}
              >
                {CATEGORY_INFO[item].label}
              </button>
            ))}
          </div>
        </div>

        <div className='lg:row-span-2'>
          {/* Cukup sampulnya; isi lengkapnya dibuka satu layar penuh */}
          <div className='relative h-[440px] lg:h-[560px] [&_[data-frame]]:shadow-none'>
            <div inert className='h-full'>
              {inBrowser
                ? <ThemePreview key={shown} data={demo} startOpen={false} />
                : <div className='mx-auto aspect-[366/746] h-[calc(100%-24px)] overflow-hidden rounded-[36px]'><ThemeCover sizes='600px' src={theme.coverImage} name={theme.productName} /></div>}
            </div>
            <Link href={fullUrl} tabIndex={-1} aria-hidden='true' className='absolute inset-0' />
          </div>
          <Link
            href={fullUrl}
            className='mx-auto mt-3 flex min-h-12 w-fit items-center gap-2 rounded-lg border border-(--garis) bg-(--lembar) px-6 font-semibold hover:border-(--tinta)'
          >
            <Maximize2 size={18} aria-hidden='true' /> Lihat satu layar penuh
          </Link>
        </div>

        <div>
          <h2 className='mb-3 font-semibold'>Yang kamu dapat</h2>
          <ul className='space-y-3 text-(--redup)'>
            {isi.map((item) => (
              <li key={item} className='flex gap-3'>
                <Check size={20} className='mt-0.5 flex-shrink-0 text-pink-600' aria-hidden='true' /> {item}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className={`sticky z-30 -mx-4 mt-8 border-t border-(--garis) bg-(--kertas) px-4 py-4 lg:hidden ${publik ? 'bottom-0' : 'bottom-16'}`}>
        {buy}
      </div>

      {similar.length > 0 && (
        <section className='mt-16 lg:mt-24'>
          <h2 className='judul mb-6 text-3xl'>Yang senada</h2>
          <ul className='grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4'>
            {similar.map((item) => <ThemeCard key={item.productId} theme={item} basePath={backTo} status={statusTemplate(item, akun)} />)}
          </ul>
        </section>
      )}
    </div>
  );
}
