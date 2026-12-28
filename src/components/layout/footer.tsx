import Link from 'next/link';

export default function Footer() {
  return (
    <footer className='border-t border-white/10 px-6 py-10 text-sm text-white/60'>
      <div className='max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6'>
        <img src='/janjiKitaPutih.png' alt='JanjiKita' width={2000} height={917} loading='lazy' className='h-10 w-auto' />
        <nav aria-label='Footer' className='flex gap-6'>
          <a href='#fitur' className='flex min-h-11 min-w-11 items-center justify-center hover:text-white'>Fitur</a>
          <Link href='/catalogue' className='flex min-h-11 min-w-11 items-center justify-center hover:text-white'>Tema</Link>
          <a href='#faq' className='flex min-h-11 min-w-11 items-center justify-center hover:text-white'>FAQ</a>
        </nav>
        <p>© {new Date().getFullYear()} JanjiKita</p>
      </div>
    </footer>
  );
}
