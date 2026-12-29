import Link from 'next/link';
import { Check } from 'lucide-react';

const INCLUDED = [
  'Jawaban tamu, check-in QR, dan rekap Excel',
  'Undangan dengan nama tiap tamu',
  'Hitung mundur, peta lokasi, dan musik pilihanmu',
  'Alamat, rekening, dan e-wallet buat yang mau kirim kado',
  'Aktif 6 bulan sejak diaktifkan',
];

export default function Price() {
  return (
    <section id='harga' className='menyusul scroll-mt-16 overflow-hidden px-5 py-20 sm:px-8 lg:py-28'>
      <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-20 gap-y-14 lg:grid-cols-[1fr_520px]'>
        <div>
          <h2 className='judul text-balance text-4xl leading-[1.1] md:text-6xl'>Bikin dulu, <span className='stabilo'>bayarnya nanti</span></h2>
          <p className='mt-5 max-w-md text-lg leading-relaxed text-(--redup)'>
            Ganti tema sepuluh kali? Boleh. Pamerkan dulu ke calon mertua? Silakan. Kamu baru bayar kalau semuanya sudah cocok dan undangannya mau disebar.
          </p>
          <Link href='/create' className='mt-8 inline-flex min-h-14 items-center tombol bg-pink-600 px-8 text-lg font-semibold text-white transition-colors hover:bg-pink-700'>
            Mulai bikin undangan
          </Link>
        </div>

        {/* Kartu harga yang keluar dari amplop */}
        <div className='kertas-asli relative'>
          <svg aria-hidden='true' viewBox='0 0 520 330' preserveAspectRatio='none' className='absolute inset-x-0 bottom-0 h-[330px] w-full overflow-visible' fill='#ffc2d6' stroke='#1d2b6b' strokeWidth='2.5' strokeLinejoin='round'>
            <path vectorEffect='non-scaling-stroke' d='M4 124 258 4l258 119-2 203L6 327Z' />
          </svg>
          <div className='kartu-harga relative mx-4 mb-20 border-2 border-(--tinta) bg-(--lembar) p-6 pb-40 sm:mx-8 sm:p-8 sm:pb-40'>
            <p className='judul text-5xl leading-none sm:text-7xl'>Rp150.000</p>
            <p className='mt-2 text-(--redup)'>Sekali bayar, buat satu acara</p>
            <ul className='mt-6 space-y-3'>
              {INCLUDED.map((item) => (
                <li key={item} className='flex gap-3'>
                  <Check size={20} className='mt-0.5 flex-shrink-0 text-pink-600' aria-hidden='true' /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div aria-hidden='true' className='absolute inset-x-0 bottom-0 h-52'>
            <svg viewBox='0 0 520 208' preserveAspectRatio='none' className='absolute inset-0 h-full w-full overflow-visible' fill='#ffdce7' stroke='#1d2b6b' strokeWidth='2.5' strokeLinejoin='round' strokeLinecap='round'>
              <path vectorEffect='non-scaling-stroke' d='M4 2 252 92q8 4 16 0L516 2l-2 202q-250 5-508 1Z' />
              <path vectorEffect='non-scaling-stroke' fill='none' d='M8 202 186 74M512 201 336 73' />
            </svg>
            <p className='absolute inset-x-0 bottom-7 text-center font-madelyn text-3xl text-pink-700 sm:text-4xl'>Untuk kalian berdua</p>
          </div>
        </div>
      </div>
    </section>
  );
}
