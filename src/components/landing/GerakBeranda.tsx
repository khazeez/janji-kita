'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import './beranda.css';

/** Menandai bagian yang terlihat: `data-tampil` sekali untuk kemunculan dan goresan stabilo, `data-main` selama terlihat untuk gerak yang berulang. */
export default function GerakBeranda({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (!('IntersectionObserver' in window)) return;
    const pengamat = new IntersectionObserver((daftar) => {
      for (const { target, isIntersecting } of daftar) {
        target.toggleAttribute('data-main', isIntersecting);
        if (isIntersecting) target.setAttribute('data-tampil', '');
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    // Baru disembunyikan setelah pengamatnya siap, jadi tanpa JavaScript semuanya tetap terbaca
    el.setAttribute('data-siap', '');
    el.querySelectorAll('.g-muncul, .stabilo, .demo, .tumpuk').forEach((t) => pengamat.observe(t));
    return () => pengamat.disconnect();
  }, []);
  return <div ref={ref} className='beranda'>{children}</div>;
}
