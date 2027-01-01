'use client';

import { useEffect, useRef, type ReactNode } from 'react';

/**
 * Memunculkan bagian saat digulir, dan menghentikan gerak yang sedang tidak terlihat.
 * Bagian, butir di dalamnya, dan elemen `data-hiasan` mendapat `data-muncul` ("belum" lalu "sudah") dan `data-main` selama terlihat; geraknya diatur CSS tema.
 */
export default function Gerak({ children, masuk, judul }: { children: ReactNode; masuk?: string; judul?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const watch = useRef<{ observer: IntersectionObserver; seen: WeakSet<Element> } | null>(null);

  // Tanpa daftar dependensi: di editor, bagian bisa bertambah setiap kali isinya berubah.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    watch.current ??= {
      seen: new WeakSet(),
      observer: new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
          target.toggleAttribute('data-main', isIntersecting);
          if (isIntersecting) target.setAttribute('data-muncul', 'sudah');
        }
      }, { rootMargin: '0px 0px -8% 0px' }),
    };
    const { observer, seen } = watch.current;
    ref.current?.querySelectorAll('section, [data-hiasan], .a-sudut, .s-event, .s-person, .s-story li, .k-photos li, .k-gift').forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      el.setAttribute('data-muncul', 'belum');
      observer.observe(el);
    });
  });
  useEffect(() => () => {
    watch.current?.observer.disconnect();
    watch.current = null;
  }, []);

  return <div ref={ref} className='s-gerak' data-masuk={masuk} data-judul={judul}>{children}</div>;
}
