import Link from 'next/link';
import { LANDING_PAGES } from '@/lib/stylePages';

export default function Footer() {
  return (
    <footer className='garis-atas px-5 py-10 text-sm text-(--redup) sm:px-8'>
      <nav aria-label='Undangan per acara dan gaya' className='mx-auto mb-6 flex max-w-6xl flex-wrap justify-center gap-x-6 md:justify-start'>
        {LANDING_PAGES.map((page) => (
          <Link key={page.slug} href={`/undangan/${page.slug}`} className='flex min-h-11 items-center hover:text-(--tinta)'>{page.label}</Link>
        ))}
      </nav>
      <div className='max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6'>
        <img src='/janjiKitaPutih.webp' alt='JanjiKita' width={2000} height={917} loading='lazy' className='h-10 w-auto logo' />
        <nav aria-label='Footer' className='flex gap-6'>
          <Link href='/buku-tamu' className='flex min-h-11 min-w-11 items-center justify-center hover:text-(--tinta)'>Buku tamu</Link>
          <Link href='/catalogue' className='flex min-h-11 min-w-11 items-center justify-center hover:text-(--tinta)'>Tema</Link>
          <Link href='/blog' className='flex min-h-11 min-w-11 items-center justify-center hover:text-(--tinta)'>Artikel</Link>
          <Link href='/#faq' className='flex min-h-11 min-w-11 items-center justify-center hover:text-(--tinta)'>FAQ</Link>
        </nav>
        <p>© {new Date().getFullYear()} JanjiKita</p>
      </div>
    </footer>
  );
}
