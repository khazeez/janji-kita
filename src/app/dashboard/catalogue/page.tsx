'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import FavoriteButton from '@/components/catalogue/FavoriteButton';
import ThemeBrowser from '@/components/catalogue/ThemeBrowser';
import { secondaryButton } from '@/components/layout/dashboard-ui/styles';
import { useCurrentUser, useFavorites } from '@/hooks/useData';

export default function DashboardCatalogue() {
  const { data: user } = useCurrentUser();
  const { data: favorites = [] } = useFavorites(user?.id);

  return (
    <div className='space-y-6 text-white'>
      <div className='flex items-start justify-between gap-4'>
        <div>
          <h1 className='text-xl font-bold lg:text-2xl'>Pilih tema</h1>
          <p className='mt-1 text-sm text-gray-400'>Buka temanya untuk melihat contoh di acaramu.</p>
        </div>
        <Link href='/dashboard/favorite' className={secondaryButton}>
          <Heart className='h-4 w-4 text-pink-400' aria-hidden='true' /> Favorit ({favorites.length})
        </Link>
      </div>
      <ThemeBrowser basePath='/dashboard/catalogue' action={(theme) => <FavoriteButton theme={theme} />} />
    </div>
  );
}
