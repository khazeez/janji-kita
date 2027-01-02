'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import ThemeCover from '@/components/catalogue/ThemeCover';
import { useProducts } from '@/hooks/useData';
import { keTingkat } from '@/lib/tingkat';

/** Kanvas kosong dan semua template gratis */
export default function Mulai() {
  const { data } = useProducts();
  const gratis = (data || []).filter((p) => keTingkat(p.tier) === 'bronze');
  const kartu = 'block aspect-[7/10] w-full overflow-hidden rounded-lg bg-(--teduh)';
  return (
    <ul className='grid grid-cols-3 gap-4 sm:max-w-xl sm:gap-6'>
      <li><Link href='/create?theme=kosong' className='group block font-semibold'><span className={`${kartu} flex! items-center justify-center border border-(--garis) bg-(--lembar) text-pink-400 group-hover:border-pink-600`}><Plus size={30} aria-hidden='true' /></span><span className='mt-2 block text-sm'>Halaman kosong</span></Link></li>
      {gratis.map((p) => (
        <li key={p.productId}><Link href={`/create?theme=${p.productId}`} className='block text-sm font-semibold'><span className={kartu}><ThemeCover src={p.coverImage} name={p.productName} sizes='180px' /></span><span className='mt-2 block'>{p.productName}</span></Link></li>
      ))}
    </ul>
  );
}
