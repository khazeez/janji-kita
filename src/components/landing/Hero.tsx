'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';

/** Tema contoh dan warna latar yang mengikutinya */
const COLORS: Record<string, string> = {
  Lorong: '#fde0cc', Jawa: '#eedfc6', Samudra: '#ffe8b3', Islami: '#d3ebe5', Kinetik: '#dfdfff', Monokrom: '#e8e6e4',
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
  'flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-[0_8px_20px_-8px_rgba(42,11,38,.4)] transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-pink-600';

const nameInput =
  'block min-h-14 w-full min-w-0 rounded-xl border border-[#2a0b26]/15 bg-white px-4 text-lg! placeholder:text-[#2a0b26]/55 focus:border-pink-600 focus:outline-2 focus:outline-pink-600';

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
    <section style={{ backgroundColor: COLORS[theme] }} className='overflow-hidden px-5 pb-14 pt-24 text-[#2a0b26] transition-colors duration-500 sm:px-8 lg:pb-16'>
      <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1fr)_540px]'>
        <div className='min-w-0'>
          <h1 className='judul max-w-xl text-balance text-5xl leading-[1.05] sm:text-6xl xl:text-[4.25rem]'>
            Ketik nama kalian, undangannya jadi.
          </h1>
          <p className='mt-5 max-w-md text-lg leading-relaxed text-[#5a4455]'>
            Pilih tema, isi tanggalnya, lalu sebar lewat WhatsApp. Siapa yang datang dan berapa orang, langsung kelihatan di layarmu.
          </p>

          <form onSubmit={create} className='mt-7 max-w-md'>
            <p id='nama-mempelai' className='mb-3 font-medium'>Siapa yang mau menikah?</p>
            <div role='group' aria-labelledby='nama-mempelai' className='grid grid-cols-2 gap-3'>
              <input
                aria-label='Nama mempelai pria' placeholder='Budi' maxLength={12} autoComplete='off' spellCheck={false}
                value={names.name} onChange={change('name')} className={nameInput}
              />
              <input
                aria-label='Nama mempelai wanita' placeholder='Siti' maxLength={12} autoComplete='off' spellCheck={false}
                value={names.partnerName} onChange={change('partnerName')} className={nameInput}
              />
            </div>
            <button type='submit' className='mt-3 min-h-14 w-full rounded-xl bg-pink-600 px-5 py-2 text-lg font-semibold text-white transition-colors hover:bg-pink-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600'>
              {names.name.trim() && names.partnerName.trim() ? `Buat undangan ${names.name.trim()} & ${names.partnerName.trim()}` : 'Buat undangan gratis'}
            </button>
          </form>
          <p className='mt-4 max-w-md pr-16 text-[#5a4455] sm:pr-0'>
            Gratis sampai kamu puas. <strong className='font-semibold text-[#2a0b26]'>Rp150.000 sekali bayar</strong> saat siap disebar.
          </p>
        </div>

        <div className='min-w-0'>
          <div className='relative h-[600px] lg:h-[690px]'>
            {/* Tema sebelum dan sesudahnya mengintip di belakang HP */}
            {[-1, 1].map((side) => (
              <img
                key={side} src={cover(near(side))} alt='' width={600} height={857} onClick={() => pick(side)}
                className={`absolute top-1/2 aspect-[7/10] h-[66%] w-auto max-w-none -translate-y-1/2 cursor-pointer rounded-2xl object-cover shadow-[0_24px_50px_-16px_rgba(42,11,38,.45)] transition-transform duration-300 ${
                  side < 0 ? '-left-10 -rotate-9 hover:-rotate-12 lg:left-0' : '-right-10 rotate-9 hover:rotate-12 lg:right-0'
                }`}
              />
            ))}
            <div className='relative h-full [&_div:has(>div>[data-frame])]:overflow-visible [&_[data-frame]]:shadow-[0_40px_70px_-20px_rgba(42,11,38,.6)] pointer-events-none [&_[data-frame]]:pointer-events-auto'>
              {live ? <LivePreview theme={theme} names={[names.name.trim() || 'Budi', names.partnerName.trim() || 'Siti']} /> : <Placeholder theme={theme} />}
            </div>
          </div>
          <div className='mt-4 flex items-center justify-center gap-3'>
            <button type='button' aria-label='Tema sebelumnya' onClick={() => pick(-1)} className={arrow}><ArrowLeft size={20} /></button>
            <p role='status' className='judul min-w-36 text-center text-2xl'>{theme}</p>
            <button type='button' aria-label='Tema berikutnya' onClick={() => pick(1)} className={arrow}><ArrowRight size={20} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
