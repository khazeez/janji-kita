import Link from 'next/link';

export default function Themes() {
  return (
    <section className='px-6 py-20 lg:py-28 text-white bg-gray-950'>
      <div className='max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center'>
        <div className='grid grid-cols-2 gap-4 max-w-md mx-auto w-full'>
          <figure>
            <div className='relative aspect-[9/16] rounded-3xl overflow-hidden border border-white/15'>
              <img
                src='/images/opt/wedding3.webp'
                alt=''
                width={640}
                height={1142}
                loading='lazy'
                decoding='async'
                className='absolute inset-0 w-full h-full object-cover brightness-50'
              />
              <div className='absolute inset-x-0 bottom-8 text-center px-3'>
                <p className='text-[10px] tracking-widest'>THE WEDDING OF</p>
                <p className='mt-1 text-2xl font-brown-sugar'>Budi & Siti</p>
              </div>
            </div>
            <figcaption className='mt-3 text-center text-sm text-white/70'>Glasses</figcaption>
          </figure>
          <figure className='mt-10'>
            <div className='aspect-[9/16] rounded-3xl bg-[#f5f0e8] text-[#3d2b1f] flex flex-col items-center justify-center gap-4 text-center px-4'>
              <span className='h-px w-12 bg-[#c9a96e]' />
              <p className='text-xl font-serif'>Undangan Pernikahan</p>
              <p className='text-lg font-serif italic'>Budi & Siti</p>
              <span className='h-px w-12 bg-[#c9a96e]' />
            </div>
            <figcaption className='mt-3 text-center text-sm text-white/70'>Adat</figcaption>
          </figure>
        </div>
        <div className='text-center lg:text-left'>
          <h2 className='text-3xl md:text-5xl font-bold text-balance'>Undangan digitalnya sudah termasuk</h2>
          <p className='mt-5 text-white/70 max-w-lg mx-auto lg:mx-0'>
            Pilih tema, isi data acara, lalu tambahkan galeri foto, peta lokasi, dan amplop digital.
            Tamu membukanya langsung di browser HP.
          </p>
          <Link
            href='/catalogue'
            className='mt-8 inline-flex px-7 py-4 rounded-xl border border-pink-400/60 hover:border-pink-400 font-semibold transition-colors'
          >
            Lihat tema
          </Link>
        </div>
      </div>
    </section>
  );
}
