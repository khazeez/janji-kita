import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import Doodle from '@/components/coretan/Doodle';
import { smallCover } from '@/lib/themeCover';
import GuestCounter from './GuestCounter';
import QrDoodle from './QrDoodle';
import Say, { type Line } from './Say';
import SectionHead from './SectionHead';

/** Gerakan yang mengikuti guliran; keyframes-nya di situs.css. `from` dan `to` = bagian guliran tempat gerakannya berjalan. */
const move = (name: string, from: number, to: number) => ({ '--gerak': name, '--dari': `${from}%`, '--sampai': `${to}%` }) as CSSProperties;

/** Tiga tema yang membuka seperti kipas, lalu yang tengah terpilih */
function ThemeFan() {
  return (
    <div aria-hidden='true' className='relative mx-auto h-64 w-full max-w-sm sm:h-72'>
      {[['Jawa', 'left-[3%] top-6 -rotate-9', 'kipas-kiri'], ['Manga', 'right-[3%] top-6 rotate-9', 'kipas-kanan'], ['Origami', 'left-1/2 top-0 z-10 -ml-[18%]', '']].map(([name, place, motion]) => (
        <div key={name} className={`absolute w-[36%] ${place}`}>
          <img
            src={name === 'Origami' ? '/images/contoh/origami.webp' : smallCover(name)} alt='' width={360} height={514} loading='lazy' decoding='async' style={motion ? move(motion, 15, 40) : undefined}
            className={`aspect-[7/10] w-full border-[5px] border-[#fff] object-cover shadow-[0_10px_24px_-10px_rgba(29,43,107,.5)] ${motion ? 'gerak' : ''}`}
          />
        </div>
      ))}
      <span className='gerak absolute left-1/2 top-[72%] z-20 ml-[9%] flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#1d2b6b] bg-[#fff]' style={move('cap', 40, 50)}>
        <Doodle name='hati' className='h-8 w-9 text-pink-600' />
      </span>
    </div>
  );
}

/** Amplop dengan nama penerimanya */
export function Envelope({ name, className = 'h-44 max-w-xs sm:h-48', small }: { name: string; className?: string; small?: boolean }) {
  return (
    <div className={`kertas-asli relative mx-auto w-full ${className}`}>
      <svg aria-hidden='true' viewBox='0 0 256 144' preserveAspectRatio='none' className='absolute inset-0 h-full w-full overflow-visible' fill='#ffdce7' stroke='#1d2b6b' strokeWidth='2.5' strokeLinejoin='round' strokeLinecap='round'>
        <path vectorEffect='non-scaling-stroke' d='M3 3 253 2l-2 139-247 1Z' />
        <path vectorEffect='non-scaling-stroke' fill='#ffc2d6' d='M3 3 122 62q6 3 12 0L253 2Z' />
      </svg>
      <p className={`absolute inset-x-3 text-center ${small ? 'bottom-2' : 'bottom-4'}`}>
        <span className={`block text-(--redup) ${small ? 'text-xs' : 'text-sm'}`}>Kepada</span>
        <span className={`judul block truncate leading-tight text-(--tinta) ${small ? 'text-lg' : 'text-3xl'}`}>{name}</span>
      </p>
    </div>
  );
}

/** Amplop yang keluar satu per satu, masing-masing sudah bernama */
function Envelopes() {
  const names = [['Tante Rina', 'left-0 top-0 -rotate-3'], ['Pak Ahmad', 'right-0 top-[4.5rem] rotate-3'], ['Dewi & keluarga', 'bottom-0 left-[8%] -rotate-2']];
  return (
    <div aria-hidden='true' className='relative mx-auto h-76 w-full max-w-md'>
      {names.map(([name, place], i) => (
        <div key={name} className={`absolute w-44 sm:w-52 ${place}`}>
          <div className='gerak' style={move('jatuh', 12 + i * 10, 28 + i * 10)}><Envelope name={name} className='h-30' small /></div>
        </div>
      ))}
    </div>
  );
}

/** Pesan dari tamu yang jauh, tertulis sedikit demi sedikit */
function Reply() {
  return (
    <figure className='kertas-asli mx-auto w-full max-w-sm coret bg-(--lembar) p-5 text-(--tinta) sm:p-6'>
      <figcaption className='flex items-baseline justify-between gap-3'>
        <span className='font-semibold'>Mbah Uti</span>
        <span className='text-sm text-(--redup)'>Tidak bisa hadir</span>
      </figcaption>
      <blockquote className='judul mt-3 text-2xl leading-snug'>
        {['Mbah doakan dari rumah,', 'ya, Nduk. Yang rukun.'].map((line, i) => (
          <span key={line} className='gerak block' style={move('tulis', 25 + i * 11, 36 + i * 11)}>{line} </span>
        ))}
      </blockquote>
    </figure>
  );
}

/** QR dipindai, lalu cap masuknya turun */
function CheckedIn() {
  return (
    <div aria-hidden='true' className='kertas-asli mx-auto flex max-w-md rotate-1 items-center gap-5 border-2 border-(--tinta) bg-(--lembar) p-5 sm:gap-7 sm:p-7'>
      <div className='relative flex-shrink-0 overflow-hidden'>
        <QrDoodle className='h-28 w-28 sm:h-32 sm:w-32' />
        <span className='gerak absolute inset-x-0 top-0 h-full border-b-4 border-pink-600 opacity-0' style={move('pindai', 20, 40)} />
      </div>
      <div className='min-w-0'>
        <p className='judul text-2xl leading-tight'>Rina Wijaya</p>
        <p className='mt-1 text-(--redup)'>Datang berdua</p>
        <div className='mt-4 w-fit -rotate-6'><p className='gerak judul border-[3px] border-green-800 px-3 py-1 text-xl text-green-800' style={move('cap', 40, 50)}>Masuk 11.10</p></div>
      </div>
    </div>
  );
}

type Scene = { title: string; before: Line[]; answer: string; after: Line[]; show: ReactNode; link?: { href: string; label: string } };

const SCENES: Scene[] = [
  {
    title: 'Pertama, pilih tema',
    before: [
      { by: 'Kinan', text: 'Bas, aku maunya yang adat Jawa.' },
      { by: 'Baskara', text: 'Yah, aku sudah naksir yang kayak komik.' },
      { by: 'Kinan', text: 'Ini sudah malam ketiga kita debat, lho…', mood: 'bingung' },
    ],
    answer: 'Di JanjiKita, semua tema bisa dicoba gratis, langsung pakai nama berdua.',
    after: [
      { by: 'Baskara', text: 'Eh, yang burung kertas ini bagus!' },
      { by: 'Kinan', text: 'Iya! Ini kita banget!', mood: 'senang' },
    ],
    show: <ThemeFan />,
  },
  {
    title: 'Tema beres. Sekarang, 200 nama',
    before: [
      { by: 'Baskara', text: 'Sudah nulis dua belas nama. Tanganku pegal.' },
      { by: 'Kinan', text: 'Bas… itu baru saudara dari ibuku.' },
      { by: 'Baskara', text: 'Masih ada 188 lagi?!', mood: 'kaget' },
    ],
    answer: 'Unggah daftarnya dari Excel. Tiap tamu langsung punya undangan atas namanya.',
    after: [
      { by: 'Baskara', text: 'Hah, sudah jadi semua?', mood: 'senang' },
      { by: 'Kinan', text: 'Yuk, langsung kita sebar!' },
    ],
    show: <Envelopes />,
  },
  {
    title: 'Sudah disebar. Yang datang berapa?',
    before: [
      { by: 'Kinan', text: 'Katering minta angka pasti. Besok!' },
      { by: 'Baskara', text: 'Pak Hendra jawabnya “insyaallah”. Itu dihitung berapa?' },
      { by: 'Kinan', text: 'Kalau makanannya kurang, aku nangis beneran.', mood: 'bingung' },
    ],
    answer: 'Tamu menjawab langsung di undangannya. Porsinya terhitung sendiri.',
    after: [
      { by: 'Baskara', text: 'Pak Hendra ternyata datang berempat!' },
      { by: 'Kinan', text: 'Akhirnya ada angkanya. Lega banget!', mood: 'senang' },
    ],
    show: <GuestCounter />,
  },
  {
    title: 'Di antara jawaban itu, ada Mbah',
    before: [
      { by: 'Kinan', text: 'Bas… Mbah Uti nggak bisa datang.' },
      { by: 'Baskara', text: 'Rumahnya sembilan jam dari sini, Nan. Mbah pasti juga pengin banget ikut.' },
    ],
    answer: 'Tamu yang jauh tetap bisa menuliskan doanya di undangan.',
    after: [
      { by: 'Kinan', text: 'Sudah kubaca lima kali, tetap saja nangis.' },
      { by: 'Baskara', text: 'Habis ini kita telepon Mbah, ya.', mood: 'senang' },
    ],
    show: <Reply />,
  },
  {
    title: 'Besok hari H',
    before: [
      { by: 'Kinan', text: 'Kalau antreannya panjang gimana? Kalau buku tamunya hilang?', mood: 'bingung' },
      { by: 'Baskara', text: 'Nan, tarik napas dulu.' },
      { by: 'Kinan', text: 'Kamu kok bisa tenang, sih?' },
    ],
    answer: 'QR tamu dipindai, langsung masuk, semua tercatat. Tersedia mulai kelas Seru.',
    after: [
      { by: 'Baskara', text: 'Soalnya semua sudah beres. Besok kita tinggal salaman.' },
      { by: 'Kinan', text: 'Berarti besok… kita tinggal bahagia?', mood: 'senang' },
    ],
    show: <CheckedIn />,
    link: { href: '/buku-tamu', label: 'Coba jadi penjaga meja tamu' },
  },
];

/** Cerita Kinan dan Baskara dari memilih tema sampai hari H: bingung berdua, ketemu jalannya, lalu lega berdua */
export default function Story() {
  return (
    // overflow-clip, bukan hidden: hidden membuat animasi guliran di dalamnya tidak jalan
    <section id='fitur' className='menyusul kertas-teduh scroll-mt-16 overflow-clip px-5 py-16 sm:px-8 lg:py-24'>
      <div className='mx-auto max-w-6xl'>
        <SectionHead title={<>Mau nikah,<br /> <span className='stabilo'>kok bingung semua ya?</span></>}>
          Jam dua pagi. Kinan belum bisa tidur, jadi Baskara ikut dibangunkan.
        </SectionHead>
        <Doodle name='kusut' className='gerak -mb-1 ml-6 mt-8 h-16 w-28 -scale-x-100 text-pink-600' style={move('tulis', 10, 35)} />
        <ol>
          {SCENES.map((s) => (
            <li key={s.title} className='group'>
              <Doodle name='benang' className='gerak my-5 ml-2 h-24 w-10 text-pink-600 group-first:mt-0' style={move('urai', 10, 40)} />
              <h3 className='judul text-balance text-3xl leading-tight md:text-5xl'>{s.title}</h3>
              <div className='mt-8 grid grid-cols-[minmax(0,1fr)] gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,28rem)_minmax(0,28rem)] lg:justify-between'>
                <Say lines={s.before} />
                <div className='lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center'>
                  <p className='mx-auto mb-7 max-w-md text-balance text-center text-lg font-semibold leading-relaxed'>{s.answer}</p>
                  {s.show}
                  {s.link && (
                    <p className='mt-5 text-center'>
                      <Link href={s.link.href} className='inline-flex min-h-11 items-center font-semibold text-pink-700 underline underline-offset-4 hover:text-(--tinta)'>{s.link.label}</Link>
                    </p>
                  )}
                </div>
                <Say lines={s.after} />
              </div>
            </li>
          ))}
        </ol>
        {/* Siluet CC0 dari Openclipart; asalnya di src/theme/kit/ASET.md */}
        <div className='mt-14 flex flex-col items-center text-center'>
          <Doodle name='hati' className='gerak h-12 w-14 text-pink-600' style={move('cap', 12, 28)} />
          <div aria-hidden='true' className='mt-3 h-64 w-48 bg-(--tinta) [mask:url(/images/aset/sejoli-gaun.webp)_center/contain_no-repeat]' />
          <p className='judul mt-5 text-4xl leading-tight'>Sah!</p>
        </div>
      </div>
    </section>
  );
}
