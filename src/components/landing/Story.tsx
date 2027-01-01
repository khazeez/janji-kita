import type { ReactNode } from 'react';
import Link from 'next/link';
import Doodle from '@/components/coretan/Doodle';
import GuestCounter from './GuestCounter';
import QrDoodle from './QrDoodle';
import SectionHead from './SectionHead';

/** Daftar tamu yang ditulis tangan, nama pertama diberi hati */
function FirstName() {
  return (
    <div aria-hidden='true' className='kertas-kuning mx-auto w-full max-w-sm -rotate-1 border-2 border-(--tinta) px-6 py-5'>
      <p className='text-sm text-(--redup)'>Daftar tamu</p>
      <ol className='judul mt-2 space-y-2 text-2xl leading-tight'>
        <li className='relative w-fit text-3xl text-pink-700'>1. Mbah Uti<Doodle name='hati' className='absolute -right-10 top-0 h-7 w-8' /></li>
        <li>2. Tante Rina</li>
        <li>3. Pak Ahmad</li>
        <li className='text-(--redup)'>4. …</li>
      </ol>
    </div>
  );
}

/** Amplop dengan nama penerimanya */
export function Envelope({ name }: { name: string }) {
  return (
    <div className='kertas-asli relative mx-auto h-44 w-full max-w-xs rotate-1 sm:h-48'>
      <svg aria-hidden='true' viewBox='0 0 256 144' preserveAspectRatio='none' className='absolute inset-0 h-full w-full overflow-visible' fill='#ffdce7' stroke='#1d2b6b' strokeWidth='2.5' strokeLinejoin='round' strokeLinecap='round'>
        <path vectorEffect='non-scaling-stroke' d='M3 3 253 2l-2 139-247 1Z' />
        <path vectorEffect='non-scaling-stroke' fill='#ffc2d6' d='M3 3 122 62q6 3 12 0L253 2Z' />
      </svg>
      <p className='absolute inset-x-4 bottom-4 text-center'>
        <span className='block text-sm text-(--redup)'>Kepada</span>
        <span className='judul block truncate text-3xl leading-tight text-(--tinta)'>{name}</span>
      </p>
    </div>
  );
}

/** Jawaban yang masuk dari undangan */
function Reply() {
  return (
    <figure className='kertas-asli mx-auto w-full max-w-sm coret bg-(--lembar) p-5 text-(--tinta) sm:p-6'>
      <figcaption className='flex items-baseline justify-between gap-3'>
        <span className='font-semibold'>Mbah Uti</span>
        <span className='text-sm text-(--redup)'>Tidak bisa hadir</span>
      </figcaption>
      <blockquote className='judul mt-3 text-2xl leading-snug'>Mbah sudah nggak kuat jalan jauh, Nduk. Mbah doakan dari rumah, ya.</blockquote>
    </figure>
  );
}

/** Tamu yang baru dipindai QR-nya */
function CheckedIn() {
  return (
    <div aria-hidden='true' className='kertas-asli mx-auto flex max-w-md rotate-1 items-center gap-5 border-2 border-(--tinta) bg-(--lembar) p-5 sm:gap-7 sm:p-7'>
      <QrDoodle className='h-28 w-28 flex-shrink-0 sm:h-32 sm:w-32' />
      <div className='min-w-0'>
        <p className='judul text-2xl leading-tight'>Mbah Uti</p>
        <p className='mt-1 text-(--redup)'>Datang berdua</p>
        <p className='judul mt-4 w-fit -rotate-6 border-[3px] border-green-800 px-3 py-1 text-xl text-green-800'>Masuk 08.10</p>
      </div>
    </div>
  );
}

const CHAPTERS: { when: string; time: string; title: string; story: string[]; help: string; show: ReactNode; link?: { href: string; label: string } }[] = [
  {
    when: 'H-45', time: 'Kamis, 21.40', title: 'Nama pertama',
    story: [
      'Siti membuka buku dan mulai menulis daftar tamu. Nama pertama yang ia tulis bukan teman kantor, bukan juga bosnya Budi.',
      'Mbah Uti. Yang dulu mengantarnya sekolah setiap pagi, jalan kaki, sambil membawakan tasnya.',
    ],
    help: 'Daftar tamu bisa diketik satu-satu atau diunggah dari Excel.',
    show: <FirstName />,
  },
  {
    when: 'H-30', time: 'Jumat, 19.05', title: 'Undangannya sampai',
    story: [
      'Rumah Mbah sembilan jam dari kota. Siti mengirim undangannya lewat WhatsApp, lalu menunggu.',
      'Di desa, Mbah mencari kacamatanya. Di layar HP itu ada namanya sendiri. Bukan “Bapak/Ibu/Saudara/i”.',
    ],
    help: 'Setiap tamu menerima undangan dengan namanya sendiri.',
    show: <Envelope name='Mbah Uti' />,
  },
  {
    when: 'H-14', time: 'Minggu, 13.05', title: 'Jawaban yang ditunggu',
    story: ['Jawaban tamu masuk satu per satu. Lalu muncul nama itu.', 'Siti membacanya tiga kali. Budi tidak bilang apa-apa, cuma menggeser duduknya lebih dekat.'],
    help: 'Tamu menjawab dan menitip pesan langsung di undangannya. Semuanya tersimpan.',
    show: <Reply />,
  },
  {
    when: 'H-7', time: 'Minggu, 06.20', title: 'Mbah berubah pikiran',
    story: ['Pagi-pagi sekali, satu jawaban berubah.', 'Mbah Uti: hadir, berdua. Pakde yang menyetir. Katanya, “Masa cucunya nikah, Mbah cuma lihat dari HP.”'],
    help: 'Jawaban bisa diubah, dan jumlah porsi untuk katering ikut menyesuaikan.',
    show: <GuestCounter />,
  },
  {
    when: 'Hari H', time: 'Minggu, 08.10', title: 'Tamu paling pagi',
    story: ['Gedung masih sepi, kursi baru separuh ditata. Di meja depan, satu QR dipindai.', 'Siti lari keluar dari ruang rias. Riasannya belum selesai, dan sekarang harus diulang dari awal.'],
    help: 'Mulai kelas Seru, penerima tamu cukup memindai QR dari HP. Kalian tinggal menyambut.',
    show: <CheckedIn />,
    link: { href: '/buku-tamu', label: 'Coba jadi penjaga meja tamu' },
  },
];

/** Satu cerita dari daftar tamu sampai hari H; fiturnya terlihat lewat kejadiannya */
export default function Story() {
  return (
    <section id='fitur' className='menyusul kertas-teduh scroll-mt-16 overflow-hidden px-5 py-16 sm:px-8 lg:py-24'>
      <div className='mx-auto max-w-6xl'>
        <SectionHead title={<>Semuanya berawal dari <span className='stabilo'>satu nama</span></>}>
          Undangan itu bukan soal kertas atau link. Ini soal siapa yang kalian ingin lihat, waktu pintunya dibuka.
        </SectionHead>
        <ol className='mt-12 lg:mt-16'>
          {CHAPTERS.map((c) => (
            <li key={c.when} className='group relative grid grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-8 pb-16 pl-7 last:pb-0 lg:grid-cols-[minmax(0,1fr)_28rem] lg:pb-24 lg:pl-12'>
              {/* Garis waktu dari satu hari ke hari berikutnya */}
              <span aria-hidden='true' className='absolute bottom-0 left-[7px] top-4 border-l-2 border-dashed border-(--tinta)/35 group-last:hidden' />
              <span aria-hidden='true' className='absolute left-0 top-1 h-4 w-4 rounded-full border-2 border-(--tinta) bg-pink-600' />
              <div className='babak self-start'>
                <p className='text-sm text-(--redup)'><strong className='font-semibold text-pink-700'>{c.when}</strong> · {c.time}</p>
                <h3 className='judul mt-1 text-3xl leading-tight md:text-4xl'>{c.title}</h3>
                <div className='mt-3 max-w-lg space-y-3 text-lg leading-relaxed'>
                  {c.story.map((line) => <p key={line}>{line}</p>)}
                </div>
                <p className='relative mt-5 max-w-md pl-10 text-(--redup)'>
                  <Doodle name='panah' className='absolute left-0 top-0.5 h-5 w-7 text-pink-600' />
                  {c.help}
                </p>
                {c.link && (
                  <Link href={c.link.href} className='ml-10 inline-flex min-h-11 items-center font-semibold text-pink-700 underline underline-offset-4 hover:text-(--tinta)'>
                    {c.link.label}
                  </Link>
                )}
              </div>
              <div className='babak -ml-7 lg:ml-0'>{c.show}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
