import Link from 'next/link';
import SectionHead from './SectionHead';

const FEATURES = [
  { title: 'Nama tiap tamu', text: 'Unggah daftar tamu dari Excel. Tiap orang dapat undangan atas namanya sendiri.' },
  { title: 'Konfirmasi hadir', text: 'Tamu menjawab di undangannya, perkiraan porsinya langsung terhitung.' },
  { title: 'Ucapan dan doa', text: 'Semua pesan tamu terkumpul di satu tempat, bisa dibaca lagi kapan saja.' },
  { title: 'Check-in QR', text: 'Pindai QR di pintu masuk, tamu langsung tercatat. Tersedia mulai kelas Seru.', href: '/buku-tamu', link: 'Coba check-in' },
];

export default function Features() {
  return (
    <section id='fitur' className='menyusul kertas-teduh scroll-mt-16 px-5 py-16 sm:px-8 lg:py-24'>
      <div className='mx-auto max-w-6xl'>
        <SectionHead title='Undangan dan tamu, sekalian beres' />
        <ul className='mt-10 grid gap-x-16 gap-y-10 sm:grid-cols-2 lg:mt-14'>
          {FEATURES.map((f) => (
            <li key={f.title} className='max-w-md'>
              <h3 className='judul text-3xl leading-tight'>{f.title}</h3>
              <p className='mt-2 text-lg leading-relaxed text-(--redup)'>{f.text}</p>
              {f.href && <Link href={f.href} className='inline-flex min-h-11 items-center font-semibold text-pink-700 underline underline-offset-4 hover:text-(--tinta)'>{f.link}</Link>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
