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
    <section id='harga' className='scroll-mt-16 overflow-hidden bg-white px-5 py-20 text-[#2a0b26] sm:px-8 lg:py-28'>
      <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-20 gap-y-14 lg:grid-cols-[1fr_520px]'>
        <div>
          <h2 className='judul text-balance text-4xl leading-[1.1] md:text-6xl'>Coba dulu sampai suka</h2>
          <p className='mt-5 max-w-md text-lg leading-relaxed text-[#6b5566]'>
            Buat, isi, dan ganti-ganti temanya gratis. Kamu baru bayar saat undangannya siap disebar, dan cukup sekali.
          </p>
          <Link href='/create' className='mt-8 inline-flex min-h-14 items-center rounded-xl bg-pink-600 px-8 text-lg font-semibold text-white transition-colors hover:bg-pink-700'>
            Mulai buat undangan
          </Link>
        </div>

        {/* Kartu harga yang keluar dari amplop */}
        <div className='relative'>
          <div aria-hidden='true' className='absolute inset-x-0 bottom-52 h-32 bg-pink-800 [clip-path:polygon(0_100%,50%_0,100%_100%)]' />
          <div aria-hidden='true' className='absolute inset-x-0 bottom-0 h-52 rounded-b-2xl bg-pink-800 shadow-[0_40px_60px_-24px_rgba(42,11,38,.55)]' />
          <div className='kartu-harga relative mx-4 mb-20 rounded-xl bg-white p-6 pb-40 shadow-[0_10px_40px_-10px_rgba(42,11,38,.4)] sm:mx-8 sm:p-8 sm:pb-40'>
            <p className='judul text-5xl leading-none sm:text-7xl'>Rp150.000</p>
            <p className='mt-2 text-[#6b5566]'>Sekali bayar untuk satu acara</p>
            <ul className='mt-6 space-y-3'>
              {INCLUDED.map((item) => (
                <li key={item} className='flex gap-3'>
                  <Check size={20} className='mt-0.5 flex-shrink-0 text-pink-600' aria-hidden='true' /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div aria-hidden='true' className='absolute inset-x-0 bottom-0 flex h-52 items-end justify-center rounded-b-2xl bg-pink-600 pb-10 text-white [clip-path:polygon(0_0,50%_42%,100%_0,100%_100%,0_100%)]'>
            <span className='judul text-2xl sm:text-3xl'>Untuk kalian berdua</span>
          </div>
        </div>
      </div>
    </section>
  );
}
