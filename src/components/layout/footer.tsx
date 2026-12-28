import Link from 'next/link';

export default function Footer() {
  return (
    <footer className='border-t border-[#2a0b26]/10 bg-white px-5 py-10 text-sm text-[#6b5566] sm:px-8'>
      <div className='max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6'>
        <img src='/janjiKitaPutih.png' alt='JanjiKita' width={2000} height={917} loading='lazy' className='h-10 w-auto brightness-0' />
        <nav aria-label='Footer' className='flex gap-6'>
          <Link href='/buku-tamu' className='flex min-h-11 min-w-11 items-center justify-center hover:text-[#2a0b26]'>Buku tamu</Link>
          <Link href='/catalogue' className='flex min-h-11 min-w-11 items-center justify-center hover:text-[#2a0b26]'>Tema</Link>
          <Link href='/#faq' className='flex min-h-11 min-w-11 items-center justify-center hover:text-[#2a0b26]'>FAQ</Link>
        </nav>
        <p>© {new Date().getFullYear()} JanjiKita</p>
      </div>
    </footer>
  );
}
