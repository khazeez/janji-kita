'use client';

import Link from 'next/link';
import { Briefcase, Cake, Heart, Home, Moon, PartyPopper } from 'lucide-react';
import { CATEGORY_INFO, EVENT_CATEGORIES } from '@/lib/eventCategory';

const ICONS = {
  wedding: Heart, birthday: Cake, circumcision: Moon, gathering: Home, corporate: Briefcase, other: PartyPopper,
};

/** Langkah pertama membuat undangan. `theme` diteruskan kalau pengguna datang dari halaman tema. */
export default function CategoryPicker({ theme }: { theme?: string }) {
  return (
    <div className='grid grid-cols-2 md:grid-cols-3 gap-3'>
      {EVENT_CATEGORIES.map((category) => {
        const Icon = ICONS[category];
        const { label, hint } = CATEGORY_INFO[category];
        const query = new URLSearchParams({ step: 'data', category, ...(theme ? { theme } : {}) });
        return (
          <Link
            key={category}
            href={`/create?${query}`}
            className='flex flex-col gap-3 coret bg-(--lembar) p-4 text-left transition-transform hover:-rotate-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-500 sm:p-5'
          >
            <Icon size={26} className='text-pink-400' aria-hidden='true' />
            <span>
              <span className='judul block text-2xl leading-none text-white'>{label}</span>
              <span className='mt-2 block text-sm text-gray-400'>{hint}</span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
