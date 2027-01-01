'use client';

import { useEffect, useState } from 'react';

/** Tombol salin untuk satu contoh kalimat undangan */
export default function CopyWords({ text, name }: { text: string; name: string }) {
  const [state, setState] = useState<'' | 'Tersalin' | 'Gagal, salin manual'>('');
  useEffect(() => {
    if (!state) return;
    const timer = setTimeout(() => setState(''), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = () => navigator.clipboard.writeText(text).then(() => setState('Tersalin'), () => setState('Gagal, salin manual'));
  return (
    <button type='button' onClick={copy} className='inline-flex min-h-11 items-center font-semibold text-pink-700 underline underline-offset-4 hover:text-(--tinta)'>
      <span aria-live='polite'>{state || 'Salin'}</span><span className='sr-only'> kalimat: {name}</span>
    </button>
  );
}
