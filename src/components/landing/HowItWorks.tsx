import type { CSSProperties } from 'react';
import { KEBIJAKAN } from '@/lib/kebijakan';
import SectionHead from './SectionHead';

const LANGKAH = [
  ['Create', 'Pilih template yang kamu suka, atau mulai dari halaman kosong. Nama dan tanggalnya langsung terpasang.', ''],
  ['Customize', 'Ganti foto, warna, huruf, sampai animasinya. Belum selesai? Lanjut besok juga bisa.', 'stabilo-hijau'],
  ['Celebrate', `Aktifkan, kirim link-nya lewat WhatsApp, tinggal tunggu tamunya. Undangannya bisa dibuka ${KEBIJAKAN.bulanTerbit} bulan.`, 'stabilo-pink'],
];

export default function HowItWorks() {
  return (
    <section id='cara' className='menyusul kertas-teduh scroll-mt-16 px-5 py-16 sm:px-8 lg:py-24'>
      <div className='mx-auto max-w-6xl'>
        <SectionHead title='Cuma tiga langkah'>Semuanya bisa dari HP, sambil rebahan juga jadi.</SectionHead>
        <ol className='mt-10 grid gap-x-12 gap-y-10 md:grid-cols-3 lg:mt-14'>
          {LANGKAH.map(([judul, isi, warna], i) => (
            <li key={judul} className='g-muncul' style={{ '--i': i } as CSSProperties}>
              <h3 className='judul text-5xl leading-tight'><span className={`stabilo ${warna}`}>{i + 1}. {judul}</span></h3>
              <p className='mt-4 max-w-sm text-lg leading-relaxed text-(--redup)'>{isi}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
