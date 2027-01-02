import type { CSSProperties } from 'react';
import Link from 'next/link';
import SectionHead from './SectionHead';

const FEATURES = [
  { title: 'Ada nama tiap tamu', text: 'Punya daftarnya di Excel? Masukin aja. Tiap tamu dapat undangan atas namanya sendiri.' },
  { title: 'Ketahuan siapa yang datang', text: 'Tamu tinggal jawab di undangannya. Jumlah orangnya langsung kehitung, pesan katering jadi gampang.' },
  { title: 'Ucapannya kesimpan', text: 'Doa dan pesan dari tamu kumpul di satu tempat. Enak buat dibaca lagi nanti.' },
  { title: 'Masuk tinggal scan', text: 'Scan QR di pintu masuk, tamunya langsung tercatat. Ada di undangan yang pakai kredit berbayar.', href: '/buku-tamu', link: 'Coba scan-nya' },
];

export default function Features() {
  return (
    <section id='fitur' className='menyusul kertas-polos scroll-mt-16 px-5 py-16 sm:px-8 lg:py-24'>
      <div className='mx-auto max-w-6xl'>
        <SectionHead title={<>Urusan tamu <span className='stabilo stabilo-hijau'>sekalian beres</span></>} />
        <ul className='mt-10 grid gap-x-16 gap-y-10 sm:grid-cols-2 lg:mt-14'>
          {FEATURES.map((f, i) => (
            <li key={f.title} className='g-muncul max-w-md' style={{ '--i': i % 2 } as CSSProperties}>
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
