import Link from 'next/link';

export default function Price() {
  return (
    <section className='bg-[#ffc93c] px-5 py-20 text-[#2a0b26] sm:px-8 lg:py-24'>
      <div className='mx-auto max-w-7xl'>
        <h2 className='text-2xl font-semibold sm:text-3xl'>Satu undangan, sekali bayar</h2>
        <p className='mt-2 text-[clamp(3.4rem,14vw,12rem)] font-bold leading-none tracking-tighter'>Rp150.000</p>
        <div className='mt-8 flex flex-wrap items-center justify-between gap-8'>
          <p className='max-w-xl text-lg leading-relaxed'>
            Aktif 6 bulan, termasuk daftar tamu, konfirmasi hadir, dan check-in QR. Membuat dan mengisinya gratis; kamu membayar saat undangannya siap dibagikan.
          </p>
          <Link href='/create' className='inline-flex min-h-14 items-center rounded-full bg-[#2a0b26] px-8 text-lg font-semibold text-white transition-colors hover:bg-black'>Buat undangan</Link>
        </div>
      </div>
    </section>
  );
}
