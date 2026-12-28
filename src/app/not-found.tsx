import type { Metadata } from 'next';
import Link from 'next/link';
import { siteFont } from '@/lib/siteFont';

export const metadata: Metadata = { title: 'Halaman tidak ditemukan' };

export default function NotFound() {
  return (
    <main className={`${siteFont} kertas-kotak flex min-h-dvh flex-col items-center justify-center px-5 text-center`}>
      <h1 className='judul text-balance text-5xl leading-[1.05] sm:text-7xl'>Yah, halamannya <span className='stabilo'>nggak ada</span></h1>
      <p className='mt-5 max-w-md text-lg leading-relaxed text-(--redup)'>
        Mungkin link-nya kurang satu huruf. Kalau ini link undangan, coba minta lagi ke yang mengundang.
      </p>
      <div className='mt-8 flex flex-wrap items-center justify-center gap-4'>
        <Link href='/' className='inline-flex min-h-12 items-center tombol bg-pink-600 px-6 font-semibold text-white hover:bg-pink-700'>Ke halaman depan</Link>
        <Link href='/catalogue' className='inline-flex min-h-12 items-center px-2 font-semibold text-pink-700 underline underline-offset-4'>Lihat tema undangan</Link>
      </div>
    </main>
  );
}
