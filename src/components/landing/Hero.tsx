'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import Doodle from '@/components/coretan/Doodle';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

/** Tema contoh dan warna krayon di belakangnya */
const COLORS: Record<string, string> = {
  Lorong: '#ffb48a', Jawa: '#dcb983', Samudra: '#ffd166', Islami: '#8fd3c4', Kinetik: '#b9b8ff', Monokrom: '#c9ccd6',
};
const THEMES = Object.keys(COLORS);
const cover = (theme: string) => `/images/tema/${theme.toLowerCase()}.webp`;

const Placeholder = ({ theme }: { theme: string }) => (
  <div className='flex h-full items-center justify-center'>
    <img src={cover(theme)} alt='' width={600} height={857} className='h-[calc(100%-24px)] w-auto max-w-full aspect-[366/746] rounded-[36px] object-cover' />
  </div>
);

const LivePreview = dynamic(() => import('./LivePreview'), { ssr: false });

const arrow =
  'flex h-12 w-12 items-center justify-center coret bg-(--lembar) transition-transform hover:-rotate-6 focus-visible:outline-2 focus-visible:outline-pink-600';

/** Nama yang ditulis langsung di dalam judul. Lebarnya mengikuti tulisan lewat salinan tak terlihat di belakangnya. */
function NameField({ label, placeholder, value, onChange }: { label: string; placeholder: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <span className='relative inline-grid'>
      <span aria-hidden='true' className='invisible col-start-1 row-start-1 whitespace-pre px-[.12em]'>{value || placeholder}</span>
      <input
        aria-label={label} placeholder={placeholder} value={value} onChange={onChange} size={1} maxLength={12} autoComplete='off' spellCheck={false}
        className='peer col-start-1 row-start-1 w-full min-w-0 bg-transparent px-[.12em] text-[length:inherit]! leading-[inherit] text-pink-700 caret-pink-700 placeholder:text-pink-700/65 focus:outline-none'
      />
      <svg aria-hidden='true' viewBox='0 0 200 12' preserveAspectRatio='none' className='pointer-events-none absolute inset-x-0 bottom-[.3em] h-[.1em] w-full text-pink-700/40 peer-hover:text-pink-700 peer-focus:text-pink-700'>
        <path d='M2 8C40 2 70 3 104 6s62 4 94-2' fill='none' stroke='currentColor' strokeWidth='3' strokeLinecap='round' vectorEffect='non-scaling-stroke' />
      </svg>
    </span>
  );
}

/** Jawaban tamu yang menempel di sekitar HP */
const note = 'pointer-events-none absolute coret z-20 bg-(--lembar) px-4 py-3 text-left text-[15px] leading-snug';

/** Nama yang diketik langsung muncul di undangan di sebelahnya */
export default function Hero() {
  const router = useRouter();
  const [names, setNames] = useState({ name: '', partnerName: '' });
  const [theme, setTheme] = useState(THEMES[0]);
  const [live, setLive] = useState(false);

  // Kode tema menyusul setelah halaman tampil, supaya HP lama tidak menunggu
  useEffect(() => {
    const timer = setTimeout(() => setLive(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const change = (key: keyof typeof names) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setNames({ ...names, [key]: e.target.value });
    setLive(true);
  };

  // Perkiraan lebar kedua nama (dalam satuan ukuran huruf) supaya selalu muat satu baris
  const nameWidth = ((names.name || 'Budi').length + (names.partnerName || 'Siti').length) * 0.37 + 1.4;

  const near = (by: number) => THEMES[(THEMES.indexOf(theme) + by + THEMES.length) % THEMES.length];
  const pick = (by: number) => {
    setTheme(near(by));
    setLive(true);
  };

  const create = (e: React.FormEvent) => {
    e.preventDefault();
    // Dibaca CreateInvitation, jadi nama tidak perlu diketik dua kali
    if (names.name || names.partnerName) {
      try {
        const saved = JSON.parse(localStorage.getItem('undangan-baru') || '{}');
        localStorage.setItem('undangan-baru', JSON.stringify({ ...saved, ...names }));
      } catch {}
    }
    router.push(`/create?category=wedding&theme=${theme}`);
  };

  return (
    <section className='kertas-kotak overflow-clip px-5 pb-16 pt-28 sm:px-8 lg:pb-24'>
      <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1fr)_540px]'>
        <form onSubmit={create} className='min-w-0'>
          <h1 className='sr-only'>Undangan digital dengan nama kalian, tinggal disebar</h1>
          <div className='[container-type:inline-size]'>
            <p aria-hidden='true' className='judul relative w-fit text-5xl leading-none sm:text-7xl'>Undangan<Doodle name='sorak' className='absolute -right-12 -top-3 h-9 w-10 text-pink-600' /></p>
            <div role='group' aria-label='Nama kedua mempelai' style={{ fontSize: `min(7.5rem, ${96 / nameWidth}cqw)` }} className='flex items-baseline gap-[.14em] whitespace-nowrap font-madelyn leading-[1.4]'>
              <NameField label='Nama mempelai pria' placeholder='Budi' value={names.name} onChange={change('name')} />
              <span aria-hidden='true'>&amp;</span>
              <NameField label='Nama mempelai wanita' placeholder='Siti' value={names.partnerName} onChange={change('partnerName')} />
            </div>
            <p aria-hidden='true' className='judul text-5xl leading-[1.05] sm:text-7xl'>tinggal disebar.</p>
          </div>

          <p className='mt-6 max-w-md text-lg leading-relaxed text-(--redup)'>
            Coba ketuk namanya, ganti pakai nama kalian. Sudah mulai deg-degan? Tinggal kirim lewat WhatsApp, terus tunggu siapa saja yang bilang mau datang.
          </p>
          <button type='submit' className='mt-7 inline-flex min-h-14 max-w-full items-center gap-3 tombol bg-pink-600 px-6 py-2 text-left font-semibold sm:px-7 sm:text-lg text-white hover:bg-pink-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600'>
            {names.name.trim() && names.partnerName.trim() ? `Bikin undangan ${names.name.trim()} & ${names.partnerName.trim()}` : 'Bikin undangan kami'}
            <ArrowRight size={20} className='flex-shrink-0' aria-hidden='true' />
          </button>
          <p className='mt-4 max-w-md pr-16 text-(--redup) sm:pr-0'>
            Bikinnya gratis. <strong className='stabilo font-semibold text-(--tinta)'>Rp150.000 sekali bayar</strong>, nanti kalau sudah mau disebar.
          </p>
        </form>

        <div className='min-w-0'>
          <div className='relative h-[600px] lg:h-[690px]'>
            {/* Arsiran krayon */}
            <svg aria-hidden='true' viewBox='0 0 540 640' preserveAspectRatio='none' className='absolute -inset-x-6 inset-y-6 h-[calc(100%-3rem)] w-[calc(100%+3rem)] transition-[stroke] duration-500' fill='none' stroke={COLORS[theme]} strokeWidth='46' strokeLinecap='round' strokeLinejoin='round'>
              <path d='M150 60 420 40 70 150 480 120 40 250 505 215 35 350 510 315 45 450 495 415 80 545 460 510 150 610 400 590' />
            </svg>
            {/* Tema sebelum dan sesudahnya mengintip di belakang HP */}
            {[-1, 1].map((side) => (
              <img
                key={near(side)} src={cover(near(side))} alt='' width={600} height={857} onClick={() => pick(side)}
                className={`absolute top-1/2 aspect-[7/10] h-[66%] w-auto max-w-none -translate-y-1/2 sampul-masuk cursor-pointer rounded-lg border-4 border-white object-cover shadow-[0_8px_20px_-8px_rgba(29,43,107,.5)] transition-transform duration-300 ${
                  side < 0 ? '-left-10 -rotate-9 hover:-rotate-12 lg:left-0' : '-right-10 rotate-9 hover:rotate-12 lg:right-0'
                }`}
              />
            ))}
            <div className='relative h-full rotate-2 [&_div:has(>div>[data-frame])]:overflow-visible [&_[data-frame]]:shadow-[0_20px_36px_-16px_rgba(29,43,107,.55)] pointer-events-none [&_[data-frame]]:pointer-events-auto'>
              {live ? <LivePreview theme={theme} names={[names.name.trim() || 'Budi', names.partnerName.trim() || 'Siti']} /> : <Placeholder theme={theme} />}
            </div>
            <p aria-hidden='true' className={`${note} melayang -left-1 bottom-2 -rotate-3 sm:bottom-24 sm:left-2 lg:-left-4`}>
              <strong className='block font-semibold text-pink-700'>Bu Rina</strong>
              Kami datang berdua ya!
            </p>
            <p aria-hidden='true' className={`${note} melayang -right-1 top-24 flex rotate-3 items-center gap-2 font-semibold [animation-delay:-3s] sm:right-4 lg:-right-2`}>
              <span className='flex h-6 w-6 items-center justify-center rounded-full bg-green-700 text-white'><Check size={15} strokeWidth={3} /></span>
              9 orang hadir
            </p>
          </div>
          <div className='mt-5 flex items-center justify-center gap-3'>
            <button type='button' aria-label='Tema sebelumnya' onClick={() => pick(-1)} className={arrow}><ArrowLeft size={20} /></button>
            <p role='status' className='judul min-w-36 text-center text-2xl'>{theme}</p>
            <button type='button' aria-label='Tema berikutnya' onClick={() => pick(1)} className={arrow}><ArrowRight size={20} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
