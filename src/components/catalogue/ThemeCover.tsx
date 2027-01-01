'use client';

import { useState } from 'react';
import { smallCover, themeCover } from '@/lib/themeCover';

/** Gambar sampul tema; kalau rusak, coba sampul lokal, lalu nama temanya */
export default function ThemeCover({ src, name, className = '', sizes = '(min-width: 640px) 260px, 45vw' }: { src?: string; name: string; className?: string; sizes?: string }) {
  const local = themeCover(name);
  // Yang dicatat alamatnya, bukan urutannya: daftar tema bisa diperbarui setelah sampul lama gagal
  const [failed, setFailed] = useState<string[]>([]);
  const source = [src, local].find((s) => s && !failed.includes(s));
  if (!source) {
    return (
      <div className='flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-700 to-gray-800 p-4 text-center font-brown-sugar text-2xl text-white/80'>
        {name}
      </div>
    );
  }
  return (
    <img
      key={source}
      // Gambar dari HTML server bisa gagal sebelum onError terpasang
      ref={(img) => { if (img?.complete && img.currentSrc && !img.naturalWidth) setFailed([...failed, source]); }}
      srcSet={source === local ? `${smallCover(name)} 360w, ${local} 600w` : undefined}
      sizes={sizes}
      src={source}
      alt={name}
      loading='lazy'
      decoding='async'
      onError={() => setFailed([...failed, source])}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
