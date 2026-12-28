import Link from 'next/link';

export default function Footer() {
  return (
    <footer className='garis-atas px-5 py-10 text-sm text-[#47517f] sm:px-8'>
      <div className='max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6'>
        <img src='/janjiKitaPutih.png' alt='JanjiKita' width={2000} height={917} loading='lazy' className='h-10 w-auto brightness-0' />
        <nav aria-label='Footer' className='flex gap-6'>
          <Link href='/buku-tamu' className='flex min-h-11 min-w-11 items-center justify-center hover:text-[#1d2b6b]'>Buku tamu</Link>
          <Link href='/catalogue' className='flex min-h-11 min-w-11 items-center justify-center hover:text-[#1d2b6b]'>Tema</Link>
          <Link href='/#faq' className='flex min-h-11 min-w-11 items-center justify-center hover:text-[#1d2b6b]'>FAQ</Link>
        </nav>
        <p>© {new Date().getFullYear()} JanjiKita</p>
      </div>
    </footer>
  );
}
