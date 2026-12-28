import Link from 'next/link';
import { Check } from 'lucide-react';

const INCLUDED = [
  'Konfirmasi hadir, check-in QR, dan rekap Excel',
  'Link dengan nama masing-masing tamu',
  'Hitung mundur, peta lokasi, dan musik pilihanmu',
  'Info kado: alamat, rekening, dan e-wallet',
  'Aktif 6 bulan sejak diaktifkan',
];

export default function Price() {
  return (
    <section id='harga' className='scroll-mt-16 bg-pink-50 px-5 py-16 text-[#2a0b26] sm:px-8 lg:py-24'>
      <div className='mx-auto grid max-w-6xl items-center gap-x-20 gap-y-10 lg:grid-cols-2'>
        <div>
          <h2 className='text-xl font-semibold'>Coba dulu sampai suka</h2>
          <p className='judul mt-3 text-7xl leading-none sm:text-9xl'>Rp150.000</p>
          <p className='mt-4 max-w-md text-lg leading-relaxed text-[#6b5566]'>
            Buat, isi, dan ganti-ganti temanya gratis. Kamu baru bayar saat undangannya siap disebar, dan cukup sekali.
          </p>
          <Link href='/create' className='mt-8 inline-flex min-h-14 items-center rounded-xl bg-pink-600 px-8 text-lg font-semibold text-white transition-colors hover:bg-pink-700'>
            Mulai buat undangan
          </Link>
        </div>
        <ul className='space-y-4 text-lg'>
          {INCLUDED.map((item) => (
            <li key={item} className='flex gap-3'>
              <Check size={22} className='mt-1 flex-shrink-0 text-pink-600' aria-hidden='true' /> {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
