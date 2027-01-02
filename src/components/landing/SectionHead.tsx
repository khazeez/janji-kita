import type { ReactNode } from 'react';

/** Kepala tiap bagian di halaman depan: judul, lalu satu kalimat pengantar */
export default function SectionHead({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <div className='g-muncul max-w-3xl'>
      <h2 className='judul text-balance text-4xl leading-[1.15] md:text-6xl md:leading-[1.15]'>{title}</h2>
      {children && <p className='mt-4 max-w-xl text-pretty text-lg leading-relaxed text-(--redup)'>{children}</p>}
    </div>
  );
}
