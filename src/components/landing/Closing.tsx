import Link from 'next/link';

export default function Closing() {
  return (
    <section className='menyusul kertas-teduh px-5 py-16 text-center sm:px-8 lg:py-24'>
      <h2 className='g-muncul judul text-balance text-4xl leading-[1.15] md:text-7xl'>Yuk, bikin <span className='stabilo'>undanganmu</span></h2>
      <p className='mt-4 text-lg text-(--redup)'>Gratis sampai siap disebar.</p>
      <Link href='/create' className='tombol mt-7 inline-flex min-h-14 items-center bg-pink-600 px-7 text-lg font-semibold text-white hover:bg-pink-700'>Bikin undangan</Link>
    </section>
  );
}
