'use client';

import { useState } from 'react';
import GreetingView from './GreetingView';

/** Contoh layar sapa: ketik nama, layarnya menyapa */
export default function GreetingDemo() {
  const [name, setName] = useState('Bu Rina');
  const guest = name.trim() ? { id: 'contoh', name: name.trim() } : null;
  return (
    <div>
      <div className='aspect-video overflow-hidden rounded-xl border-[8px] border-(--tinta) bg-(--tinta)'>
        <GreetingView title='Budi & Siti' isWedding guest={guest} />
      </div>
      <div aria-hidden='true' className='mx-auto h-8 w-24 bg-(--tinta) [clip-path:polygon(15%_0,85%_0,100%_100%,0_100%)]' />
      <label className='mx-auto mt-6 flex max-w-sm flex-col gap-2 font-medium'>
        Siapa yang datang?
        <input
          value={name} onChange={(e) => setName(e.target.value)} maxLength={40} autoComplete='off' spellCheck={false} placeholder='Ketik nama tamu'
          className='min-h-14 coret bg-(--lembar) px-4 text-lg! font-normal focus:border-pink-600 focus:outline-2 focus:outline-pink-600'
        />
      </label>
    </div>
  );
}
