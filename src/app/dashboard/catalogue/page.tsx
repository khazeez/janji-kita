'use client';

import { use, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import FavoriteButton from '@/components/catalogue/FavoriteButton';
import ThemeBrowser from '@/components/catalogue/ThemeBrowser';
import { quietButton, tab, tabs } from '@/components/layout/dashboard-ui/styles';
import { dariSlug } from '@/lib/tingkat';

export default function DashboardCatalogue({ searchParams }: { searchParams: Promise<{ tingkat?: string | string[] }> }) {
  const tingkat = dariSlug(use(searchParams).tingkat);
  const [milik, setMilik] = useState(false);
  return (
    <div>
      <div className='mb-4 flex items-center justify-between gap-4'>
        <h1>Template</h1>
        <Link href='/dashboard/favorite' className={quietButton}><Heart size={17} aria-hidden='true' /> Favorit</Link>
      </div>
      <div role='group' aria-label='Template yang ditampilkan' className={`${tabs} mb-6`}>
        <button onClick={() => setMilik(false)} aria-pressed={!milik} className={tab(!milik)}>Jelajahi</button>
        <button onClick={() => setMilik(true)} aria-pressed={milik} className={tab(milik)}>Milikku</button>
      </div>
      <ThemeBrowser key={`${milik}-${tingkat}`} initialTier={tingkat} milik={milik} basePath='/dashboard/catalogue' action={(theme) => <FavoriteButton theme={theme} />} />
    </div>
  );
}
