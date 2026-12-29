import type { ReactNode } from 'react';
import Link from 'next/link';
import ThemeCover from './ThemeCover';
import type { Product } from '@/types/interface';

/** Satu tema di daftar; `action` = tombol di atas sampulnya. Kartu lebar memakai dua kolom, tulisannya di samping sampul. */
export default function ThemeCard({ theme, basePath, light, wide, wideOnPhone, action }: { theme: Product; basePath: string; light?: boolean; wide?: boolean; wideOnPhone?: boolean; action?: ReactNode }) {
  return (
    <li className={`group relative ${wideOnPhone ? 'max-sm:col-span-2 max-sm:grid max-sm:grid-cols-2 max-sm:items-center max-sm:gap-x-4' : ''} ${wide ? 'sm:col-span-2 sm:grid sm:grid-cols-2 sm:items-center sm:gap-x-7' : ''}`}>
      <div className={light ? 'foto relative transition-transform duration-300 group-odd:-rotate-1 group-even:rotate-1 group-hover:rotate-0' : ''}>
        <div className={`aspect-[7/10] overflow-hidden ${light ? '' : 'rounded-xl'}`}>
          <ThemeCover src={theme.coverImage} name={theme.productName} />
        </div>
      </div>
      {action && <div className='absolute right-2 top-2 z-10'>{action}</div>}
      <div>
      <h3 className={`judul mt-4 text-2xl leading-tight font-semibold group-hover:underline ${wideOnPhone ? 'max-sm:mt-0 max-sm:text-3xl' : ''} ${wide ? 'sm:mt-0 sm:text-4xl' : ''}`}>
        {/* after: seluruh kartu bisa diklik */}
        <Link href={`${basePath}/${encodeURIComponent(theme.productName)}`} className='after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-pink-600'>
          {theme.productName}
        </Link>
      </h3>
      {theme.description && <p className={`mt-1 text-sm leading-relaxed ${wideOnPhone ? '' : 'max-sm:line-clamp-3'} ${wide ? 'sm:mt-3 sm:text-base' : 'sm:line-clamp-3'} ${light ? 'text-(--redup)' : 'text-gray-400'}`}>{theme.description}</p>}
      </div>
    </li>
  );
}
