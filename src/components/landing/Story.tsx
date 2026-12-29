import type { ReactNode } from 'react';
import Link from 'next/link';
import Doodle from '@/components/coretan/Doodle';
import GuestCounter from './GuestCounter';
import QrDoodle from './QrDoodle';
import SectionHead from './SectionHead';

/** Amplop dengan nama tiap tamu */
function Envelopes() {
  const names = [['Tante Rina', 'left-0 top-1 -rotate-3'], ['Pak Ahmad', 'right-0 top-[4.5rem] rotate-3'], ['Dewi & keluarga', 'bottom-0 left-[8%] -rotate-2']];
  return (
    <div aria-hidden='true' className='kertas-asli relative mx-auto h-76 w-full max-w-md'>
      {names.map(([name, place]) => (
        <div key={name} className={`absolute h-30 w-44 sm:w-52 ${place}`}>
          <svg viewBox='0 0 256 144' preserveAspectRatio='none' className='absolute inset-0 h-full w-full overflow-visible' fill='#ffdce7' stroke='#1d2b6b' strokeWidth='2.5' strokeLinejoin='round' strokeLinecap='round'>
            <path vectorEffect='non-scaling-stroke' d='M3 3 253 2l-2 139-247 1Z' />
            <path vectorEffect='non-scaling-stroke' fill='#ffc2d6' d='M3 3 122 62q6 3 12 0L253 2Z' />
          </svg>
          <p className='absolute inset-x-2 bottom-2 text-center'>
            <span className='block text-xs text-(--redup)'>Kepada</span>
            <span className='judul block text-lg leading-tight text-(--tinta)'>{name}</span>
          </p>
        </div>
      ))}
    </div>
  );
}

/** Tamu yang baru dipindai QR-nya */
function CheckedIn() {
  return (
    <div aria-hidden='true' className='kertas-asli relative mx-auto flex max-w-md rotate-1 items-center gap-5 border-2 border-(--tinta) bg-(--lembar) p-5 sm:gap-7 sm:p-7'>
      <QrDoodle className='h-28 w-28 flex-shrink-0 sm:h-32 sm:w-32' />
      <div className='min-w-0'>
        <p className='judul text-2xl leading-tight'>Rina Wijaya</p>
        <p className='mt-1 text-(--redup)'>Datang berdua</p>
        <p className='judul mt-4 w-fit -rotate-6 border-[3px] border-green-800 px-3 py-1 text-xl text-green-800'>Masuk 11.10</p>
      </div>
    </div>
  );
}

const DIARY: { when: string; time: string; trouble: string; better: string; show: ReactNode; link?: { href: string; label: string } }[] = [
  {
    when: 'H-45',
    time: 'Kamis, 21.40',
    trouble: 'Budi baru selesai menulis nama tamu ke-12. Masih ada 188 lagi. Di grup keluarga, Tante sudah tanya, “Undangannya mana?”',
    better: 'Daftar tamunya tinggal diunggah dari Excel. Semua orang langsung punya undangan dengan namanya sendiri.',
    show: <Envelopes />,
  },
  {
    when: 'H-14',
    time: 'Minggu, 13.05',
    trouble: 'Katering minta jumlah porsi. Siti tanya tamunya satu per satu. Ada yang jawab “insyaallah”, ada yang cuma kirim stiker.',
    better: 'Tamu menjawab langsung di undangannya: datang atau nggak, dan berapa orang. Pak Ahmad mendadak bawa anak? Totalnya ikut berubah.',
    show: <GuestCounter />,
  },
  {
    when: 'Hari H',
    time: 'Minggu, 11.10',
    trouble: 'Antrean di meja tamu sudah sampai parkiran. Buku tamunya cuma satu. Pulpennya entah ke mana.',
    better: 'QR dipindai, tamu masuk. Budi dan Siti bisa fokus salaman dan foto-foto.',
    show: <CheckedIn />,
    link: { href: '/buku-tamu', label: 'Coba jadi penjaga meja tamu' },
  },
];

/** Cerita Budi dan Siti menurut waktu: repotnya di kiri, bantuan JanjiKita di kanan */
export default function Story() {
  return (
    <section id='fitur' className='menyusul kertas-teduh scroll-mt-16 overflow-hidden px-5 py-16 sm:px-8 lg:py-24'>
      <div className='mx-auto max-w-6xl'>
        <SectionHead title={<>Nikahnya sehari. <span className='stabilo'>Pusingnya berbulan-bulan.</span></>}>
          Undangan beres, sekarang urusan tamunya. Bayangkan Budi dan Siti: gedung sudah dapat, baju sudah pas, terus sampai di bagian ini.
        </SectionHead>
        <ol className='mt-12 lg:mt-16'>
          {DIARY.map((day) => (
            <li key={day.when} className='group relative grid grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-8 pb-14 pl-7 last:pb-0 lg:grid-cols-[minmax(0,1fr)_28rem] lg:pb-20 lg:pl-12'>
              {/* Garis waktu dari satu hari ke hari berikutnya */}
              <span aria-hidden='true' className='absolute bottom-0 left-[7px] top-4 border-l-2 border-dashed border-(--tinta)/35 group-last:hidden' />
              <span aria-hidden='true' className='absolute left-0 top-3 h-4 w-4 rounded-full border-2 border-(--tinta) bg-pink-600' />
              <div className='self-start'>
                <div className='flex flex-wrap items-baseline gap-x-3'>
                  <h3 className='judul text-3xl leading-tight text-pink-700'>{day.when}</h3>
                  <p className='text-sm text-(--redup)'>{day.time}</p>
                </div>
                <p className='mt-4 max-w-lg text-lg leading-relaxed'>{day.trouble}</p>
                <div className='kertas-asli relative ml-8 mt-5 max-w-md coret bg-[#fff3ae] p-4 sm:p-5'>
                  <Doodle name='panah' className='absolute -left-9 top-5 h-6 w-8 text-pink-600' />
                  <p className='font-semibold'>Kalau pakai JanjiKita</p>
                  <p className='mt-1 leading-relaxed'>{day.better}</p>
                </div>
                {day.link && (
                  <Link href={day.link.href} className='ml-8 mt-3 inline-flex min-h-11 items-center font-semibold text-pink-700 underline underline-offset-4 hover:text-(--tinta)'>
                    {day.link.label}
                  </Link>
                )}
              </div>
              <div className='-ml-7 lg:ml-0'>{day.show}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
