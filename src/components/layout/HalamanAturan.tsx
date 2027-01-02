import Footer from '@/components/layout/footer';
import Navbar from '@/components/layout/navbar';
import { siteFont } from '@/lib/siteFont';

/** Halaman tulisan: syarat, privasi, lisensi */
export default function HalamanAturan({ judul, pengantar, isi }: { judul: string; pengantar: string; isi: [string, string[]][] }) {
  return (
    <div className={siteFont}>
      <Navbar />
      <main className='mx-auto max-w-2xl px-5 pb-20 pt-28 sm:px-8 lg:pt-36'>
        <h1 className='judul text-4xl leading-tight sm:text-5xl'>{judul}</h1>
        <p className='mt-4 text-lg leading-relaxed text-(--redup)'>{pengantar}</p>
        {isi.map(([kepala, paragraf]) => (
          <section key={kepala} className='mt-10'>
            <h2 className='judul text-2xl'>{kepala}</h2>
            {paragraf.map((p) => <p key={p} className='mt-3 leading-relaxed'>{p}</p>)}
          </section>
        ))}
        <p className='mt-10 leading-relaxed'>Ada pertanyaan? <a href='https://wa.me/6282123436617' target='_blank' rel='noopener noreferrer' className='font-semibold text-pink-700 underline underline-offset-4'>Hubungi kami lewat WhatsApp</a>.</p>
        <p className='mt-8 text-sm text-(--redup)'>Berlaku sejak Januari 2027.</p>
      </main>
      <Footer />
    </div>
  );
}
