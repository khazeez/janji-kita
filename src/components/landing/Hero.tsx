'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import Doodle from '@/components/coretan/Doodle';
import { LOWEST_PRICE } from '@/lib/packages';
import Say from './Say';
import InvitationDeck, { DECK } from './InvitationDeck';

function NameField({ label, placeholder, value, onChange }: { label: string; placeholder: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <input
      aria-label={label} placeholder={placeholder} value={value} onChange={onChange} maxLength={12} autoComplete='off' spellCheck={false}
      className='block min-h-12 w-full min-w-0 coret bg-(--lembar) px-4 text-lg placeholder:text-(--redup) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600'
    />
  );
}

/** Nama yang diketik langsung muncul di undangan di sebelahnya */
export default function Hero() {
  const router = useRouter();
  const [names, setNames] = useState({ name: '', partnerName: '' });
  const [theme, setTheme] = useState(DECK[0]);

  const change = (key: keyof typeof names) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setNames({ ...names, [key]: e.target.value });
  };

  const typed = names.name.trim() || names.partnerName.trim();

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
    <section className='kertas-polos overflow-clip px-5 pb-14 pt-24 sm:px-8 lg:pb-16'>
      <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1fr)_540px]'>
        <form onSubmit={create} className='min-w-0 [container-type:inline-size]'>
          <h1 className='sr-only'>Undangan digital online dengan nama kalian, tinggal disebar</h1>
          <p className='judul w-fit whitespace-nowrap text-[length:10.8cqw] leading-[1.15] sm:text-[length:min(3rem,7.9cqw)] sm:leading-tight'>
            Kenalin, ini <br className='sm:hidden' />Baskara dan Kinan,<br />
            dan mereka akan <br className='sm:hidden' />
            <span className='stabilo relative'>segera menikah!<Doodle name='sorak' className='absolute -right-9 -top-3 h-7 w-8 text-pink-600 sm:-right-8 sm:-top-5' /></span>
          </p>
          <div className='mt-9'>
            <Say still lines={[
              { by: 'Kinan', text: 'Bas, undangan kita sudah sampai mana?' },
              { by: 'Baskara', text: 'Lho, bukannya kamu yang urus?', mood: 'kaget' },
            ]} />
          </div>
          <p className='mt-4 max-w-md text-lg font-semibold leading-relaxed'>
            Kalian juga begini? Tulis nama berdua, undangannya langsung jadi.
          </p>
          <div role='group' aria-label='Nama kedua mempelai' className='mt-4 grid max-w-md grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3'>
            <NameField label='Nama mempelai pria' placeholder='Calon suami' value={names.name} onChange={change('name')} />
            <span aria-hidden='true' className='judul text-2xl'>&amp;</span>
            <NameField label='Nama mempelai wanita' placeholder='Calon istri' value={names.partnerName} onChange={change('partnerName')} />
          </div>
          <button type='submit' className='mt-6 inline-flex min-h-14 max-w-full items-center gap-3 tombol bg-pink-600 px-6 py-2 text-left font-semibold sm:px-7 sm:text-lg text-white hover:bg-pink-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600'>
            {names.name.trim() && names.partnerName.trim() ? `Bikin undangan ${names.name.trim()} & ${names.partnerName.trim()}` : 'Bikin undangan kami'}
            <ArrowRight size={20} className='flex-shrink-0' aria-hidden='true' />
          </button>
          <p className='mt-4 max-w-md pr-16 text-(--redup) sm:pr-0'>
            Bikinnya gratis. <strong className='stabilo font-semibold text-(--tinta)'>Mulai {LOWEST_PRICE} sekali bayar</strong>, nanti kalau sudah siap disebar.
          </p>
        </form>

        <InvitationDeck
          theme={theme} onTheme={setTheme}
          names={typed ? [names.name.trim() || '…', names.partnerName.trim() || '…'] : null}
        />
      </div>
    </section>
  );
}
