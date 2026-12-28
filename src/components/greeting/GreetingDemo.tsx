'use client';

import { useState } from 'react';
import GreetingView from './GreetingView';

/** Contoh layar sapa: ketik nama, layarnya menyapa */
export default function GreetingDemo() {
  const [name, setName] = useState('Bu Rina');
  const guest = name.trim() ? { id: 'contoh', name: name.trim() } : null;
  return (
    <div>
      <div className='aspect-video overflow-hidden rounded-xl border-[10px] border-[#17131a] bg-[#17131a] shadow-[0_40px_70px_-24px_rgba(42,11,38,.6)]'>
        <GreetingView title='Budi & Siti' isWedding guest={guest} />
      </div>
      <div aria-hidden='true' className='mx-auto h-8 w-24 bg-[#17131a] [clip-path:polygon(15%_0,85%_0,100%_100%,0_100%)]' />
      <label className='mx-auto mt-6 flex max-w-sm flex-col gap-2 font-medium'>
        Siapa yang datang?
        <input
          value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete='off' spellCheck={false} placeholder='Ketik nama tamu'
          className='min-h-14 rounded-xl border border-[#2a0b26]/25 bg-white px-4 text-lg! font-normal focus:border-pink-600 focus:outline-2 focus:outline-pink-600'
        />
      </label>
    </div>
  );
}
