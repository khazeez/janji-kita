'use client';

import { useState } from 'react';

/** Gambar sampul tema; kalau gambarnya rusak, tampilkan nama temanya */
export default function ThemeCover({ src, name, className = '' }: { src?: string; name: string; className?: string }) {
  const [broken, setBroken] = useState(!src);
  if (broken) {
    return (
      <div className='flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-700 to-gray-800 p-4 text-center font-brown-sugar text-2xl text-white/80'>
        {name}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      loading='lazy'
      decoding='async'
      onError={() => setBroken(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
