'use client';

import { useState } from 'react';
import { Courgette } from 'next/font/google';
import { useRouter } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import Doodle from '@/components/coretan/Doodle';
import InvitationDeck, { DECK } from './InvitationDeck';

// Satu tulisan tangan yang rapi untuk seluruh judul, termasuk nama yang diketik
const courgette = Courgette({ weight: '400', subsets: ['latin'] });

/**
 * Nama yang ditulis langsung di dalam judul. Yang terlihat adalah salinannya; input di atasnya transparan dan hanya memperlihatkan kursor,
 * karena browser memotong ujung huruf miring di dalam input.
 */
function NameField({ label, placeholder, value, onChange }: { label: string; placeholder: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void }) {
  return (
    <span className='relative inline-grid'>
      <span aria-hidden='true' className={`col-start-1 row-start-1 whitespace-pre pl-[.12em] pr-[.24em] ${value ? 'text-pink-700' : 'text-pink-700/65'}`}>{value || placeholder}</span>
      <input
        aria-label={label} placeholder={placeholder} value={value} onChange={onChange} size={1} maxLength={12} autoComplete='off' spellCheck={false}
        className='peer col-start-1 row-start-1 w-full min-w-0 bg-transparent pl-[.12em] pr-[.24em] text-[length:inherit]! leading-[inherit] text-transparent caret-pink-700 placeholder:text-transparent focus:outline-none'
      />
      <svg aria-hidden='true' viewBox='0 0 200 12' preserveAspectRatio='none' className='pointer-events-none absolute inset-x-0 bottom-[.06em] h-[.1em] w-full text-pink-700/40 peer-hover:text-pink-700 peer-focus:text-pink-700'>
        <path d='M2 8C40 2 70 3 104 6s62 4 94-2' fill='none' stroke='currentColor' strokeWidth='3' strokeLinecap='round' vectorEffect='non-scaling-stroke' />
      </svg>
    </span>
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

  // Perkiraan lebar kedua nama (dalam satuan ukuran huruf) supaya selalu muat satu baris
  const nameWidth = ((names.name || 'Budi').length + (names.partnerName || 'Siti').length) * 0.56 + 1.8;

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
        <form onSubmit={create} className='min-w-0'>
          <h1 className='sr-only'>Undangan digital online dengan nama kalian, tinggal disebar</h1>
          <div className={`${courgette.className} [container-type:inline-size]`}>
            <p aria-hidden='true' className='relative w-fit text-[2.6rem] leading-[1.25] sm:text-6xl sm:leading-[1.25]'>Undangan<Doodle name='sorak' className='absolute -right-12 -top-1 h-9 w-10 text-pink-600' /></p>
            <div role='group' aria-label='Nama kedua mempelai' style={{ fontSize: `min(5.5rem, ${96 / nameWidth}cqw)` }} className='-ml-[.12em] flex items-baseline gap-[.06em] whitespace-nowrap leading-[1.4]'>
              <NameField label='Nama mempelai pria' placeholder='Budi' value={names.name} onChange={change('name')} />
              <span aria-hidden='true'>&amp;</span>
              <NameField label='Nama mempelai wanita' placeholder='Siti' value={names.partnerName} onChange={change('partnerName')} />
            </div>
            <p aria-hidden='true' className='mt-2 text-[2.6rem] leading-[1.25] sm:text-6xl sm:leading-[1.25]'>tinggal disebar.</p>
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

        <InvitationDeck
          theme={theme} onTheme={setTheme}
          names={typed ? [names.name.trim() || 'Budi', names.partnerName.trim() || 'Siti'] : null}
        />
      </div>
    </section>
  );
}
