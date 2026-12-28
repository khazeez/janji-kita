'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';

const THEMES = ['Lorong', 'Jawa', 'Samudra', 'Islami', 'Kinetik', 'Monokrom'];
const cover = (theme: string) => `/images/tema/${theme.toLowerCase()}.webp`;

const Placeholder = ({ theme }: { theme: string }) => (
  <div className='flex h-full items-center justify-center'>
    <img src={cover(theme)} alt='' width={600} height={857} className='h-[calc(100%-24px)] w-auto max-w-full aspect-[366/746] rounded-[36px] object-cover' />
  </div>
);

const LivePreview = dynamic(() => import('./LivePreview'), { ssr: false });

const nameInput =
  'block w-full min-w-0 border-b-2 border-white/60 bg-transparent font-brown-sugar text-[clamp(3.5rem,8.5vw,8rem)]! leading-[1.15] text-white caret-white placeholder:text-white/50 focus:border-white focus:outline-none';

/** Judulnya adalah formulir: nama yang diketik langsung muncul di undangan */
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
    <section className='bg-pink-600 px-5 pt-28 text-white sm:px-8 lg:pt-32'>
      <div className='mx-auto grid max-w-7xl gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1fr)_380px]'>
        <form onSubmit={create} className='min-w-0 lg:pb-20'>
          <h1 className='max-w-2xl text-balance text-3xl font-semibold leading-tight sm:text-4xl'>
            Ketik nama kalian. Undangannya langsung jadi.
          </h1>
          <div className='mt-8'>
            <input
              aria-label='Nama mempelai pria' placeholder='Budi' maxLength={12} autoComplete='off' spellCheck={false}
              value={names.name} onChange={change('name')} className={nameInput}
            />
            <div className='mt-3 flex items-end gap-4 sm:gap-6'>
              <span aria-hidden='true' className='font-brown-sugar text-[clamp(3rem,7vw,6.5rem)] leading-[1.3]'>&amp;</span>
              <input
                aria-label='Nama mempelai wanita' placeholder='Siti' maxLength={12} autoComplete='off' spellCheck={false}
                value={names.partnerName} onChange={change('partnerName')} className={nameInput}
              />
            </div>
          </div>

          <fieldset className='mt-10 min-w-0'>
            <legend className='text-sm font-medium'>Ganti temanya</legend>
            <div className='mt-3 grid max-w-md grid-cols-6 gap-2 sm:gap-3'>
              {THEMES.map((name) => (
                <button
                  key={name} type='button' aria-label={`Tema ${name}`} aria-pressed={theme === name}
                  onClick={() => { setTheme(name); setLive(true); }}
                  className={`overflow-hidden rounded-lg outline-offset-2 transition-transform focus-visible:outline-3 focus-visible:outline-white ${
                    theme === name ? '-translate-y-2 ring-3 ring-white' : 'hover:-translate-y-1'
                  }`}
                >
                  <img src={cover(name)} alt='' width={600} height={857} className='aspect-[7/10] w-full object-cover' />
                </button>
              ))}
            </div>
          </fieldset>

          <div className='mt-10 flex flex-wrap items-center gap-x-6 gap-y-3'>
            <button type='submit' className='inline-flex min-h-14 items-center gap-3 rounded-full bg-[#2a0b26] px-8 text-lg font-semibold transition-colors hover:bg-black'>
              Pakai undangan ini <ArrowRight size={20} aria-hidden='true' />
            </button>
            <p>Gratis dibuat. Bayar saat mau dibagikan.</p>
          </div>
        </form>

        {/* Undangannya menjulur ke bagian berikutnya */}
        <div className='relative z-10 -mb-24 h-[640px] min-w-0 lg:-mb-32 lg:h-[770px] [&_.rounded-\[40px\]]:shadow-none'>
          {live ? <LivePreview theme={theme} names={[names.name.trim() || 'Budi', names.partnerName.trim() || 'Siti']} /> : <Placeholder theme={theme} />}
        </div>
      </div>
    </section>
  );
}
