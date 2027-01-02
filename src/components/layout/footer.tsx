import Link from 'next/link';
import { SITE_TAGLINE } from '@/lib/site';
import { LANDING_PAGES } from '@/lib/stylePages';

const WA = 'https://wa.me/6282123436617';
const kapital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const KELOMPOK: [string, [string, string][], string?][] = [
  ['JanjiKita', [['Template', '/catalogue'], ['Harga', '/#harga'], ['Buku tamu', '/buku-tamu'], ['Artikel', '/blog']]],
  // Judul kolomnya sudah menyebut undangan
  ['Gaya undangan', LANDING_PAGES.map((p) => [kapital(p.label.replace(/^Undangan /, '')), `/undangan/${p.slug}`]), 'col-span-2 sm:col-span-1'],
  ['Bantuan', [['Tanya jawab', '/#faq'], ['Chat WhatsApp', WA], ['Syarat', '/syarat'], ['Privasi', '/privasi'], ['Lisensi', '/lisensi']]],
];

export default function Footer() {
  return (
    <footer className='garis-atas px-5 pb-8 pt-12 text-(--redup) sm:px-8'>
      <div className='mx-auto grid max-w-6xl gap-x-12 gap-y-10 lg:grid-cols-[1.3fr_3fr]'>
        <div>
          <Link href='/' aria-label='Beranda JanjiKita' className='inline-block'><img src='/janjiKitaPutih.webp' alt='JanjiKita' width={2000} height={917} loading='lazy' className='logo h-12 w-auto' /></Link>
          <p className='mt-3'>{SITE_TAGLINE.join(' ')}</p>
        </div>
        <div className='grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-[1fr_1.6fr_1fr]'>
          {KELOMPOK.map(([judul, isi, lebar]) => (
            <nav key={judul} aria-label={judul} className={lebar && `order-last sm:order-none ${lebar}`}>
              <h2 className='font-semibold text-(--tinta)'>{judul}</h2>
              <ul className={`mt-1 ${lebar ? 'grid grid-cols-2 gap-x-8' : ''}`}>
                {isi.map(([nama, ke]) => {
                  const kelas = 'flex min-h-11 items-center underline-offset-4 hover:text-(--tinta) hover:underline';
                  return <li key={ke}>{ke === WA ? <a href={ke} target='_blank' rel='noopener noreferrer' className={kelas}>{nama}</a> : <Link href={ke} className={kelas}>{nama}</Link>}</li>;
                })}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <p className='mx-auto mt-10 max-w-6xl text-sm'>© {new Date().getFullYear()} JanjiKita</p>
    </footer>
  );
}
