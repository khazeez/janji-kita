'use client';

import { useState } from 'react';
import { themeCover } from '@/lib/themeCover';

/** Gambar sampul tema; kalau rusak, coba sampul lokal, lalu nama temanya */
export default function ThemeCover({ src, name, className = '' }: { src?: string; name: string; className?: string }) {
  const local = themeCover(name);
  const sources = [...new Set([src, local].filter(Boolean))];
  const [failed, setFailed] = useState(0);
  if (failed >= sources.length) {
    return (
      <div className='flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-700 to-gray-800 p-4 text-center font-brown-sugar text-2xl text-white/80'>
        {name}
      </div>
    );
  }
  return (
    <img
      key={sources[failed]}
      // Gambar dari HTML server bisa gagal sebelum onError terpasang
      ref={(img) => { if (img?.complete && img.currentSrc && !img.naturalWidth) setFailed(failed + 1); }}
      src={sources[failed]}
      alt={name}
      loading='lazy'
      decoding='async'
      onError={() => setFailed(failed + 1)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
