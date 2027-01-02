'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { GERAK, LAMA, MASUK, type Animasi } from '@/lib/animasi';
import './animasi.css';

// Satu pengamat untuk semua elemen di halaman
const tanya = new WeakMap<Element, (terlihat: boolean) => void>();
let pengamat: IntersectionObserver | undefined;
function amati(el: Element, kabari: (terlihat: boolean) => void) {
  if (!('IntersectionObserver' in window)) { kabari(true); return () => {}; }
  pengamat ??= new IntersectionObserver((daftar) => daftar.forEach((d) => tanya.get(d.target)?.(d.isIntersecting)));
  tanya.set(el, kabari);
  pengamat.observe(el);
  return () => { pengamat!.unobserve(el); tanya.delete(el); };
}

function Gerakan({ a, diam, children }: { a: Animasi; diam?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const adaMasuk = !!a.masuk;
  useEffect(() => {
    const el = ref.current!;
    if (diam) return;
    // Dipasang selagi pembuka terbuka: yang langsung terlihat menunggu sampai pembukanya hilang
    let pertama = !el.closest('.tema-cover') && el.closest<HTMLElement>('.tema')?.dataset.phase === 'opening';
    return amati(el, (terlihat) => {
      if (pertama && terlihat) el.dataset.awal = '';
      pertama = false;
      el.toggleAttribute('data-main', terlihat);
      if (terlihat && adaMasuk) el.dataset.muncul = 'sudah';
    });
  }, [diam, adaMasuk]);
  const masuk = a.masuk && MASUK[a.masuk];
  const gerak = a.gerak && GERAK[a.gerak];
  const gaya = {
    ...(masuk && { '--masuk': `kv-${a.masuk}`, '--lama': `${a.lama ?? LAMA}s`, '--jeda': `${a.jeda ?? 0}s`, '--irama': 'irama' in masuk ? masuk.irama : 'cubic-bezier(.16, .8, .24, 1)' }),
    ...(gerak && { '--gerak': `kv-g-${a.gerak}`, '--tempo': `${gerak.detik / (a.laju ?? 1)}s`, '--ritme': 'irama' in gerak ? gerak.irama : 'ease-in-out' }),
  } as CSSProperties;
  return (
    <div ref={ref} className='kv-hidup' style={gaya} data-kata={a.masuk === 'kata' || undefined} data-muncul={masuk && !diam ? 'belum' : undefined}>
      <div className='kv-in'><div className='kv-terus' data-gerak={a.gerak}>{children}</div></div>
    </div>
  );
}

/** Membungkus isi elemen kalau punya animasi. `diam`: di kanvas editor, baru bergerak lewat `putarAnimasi`. */
export default function Hidup({ a, diam, children }: { a: Animasi; diam?: boolean; children: ReactNode }) {
  return a.masuk || a.gerak ? <Gerakan a={a} diam={diam}>{children}</Gerakan> : children;
}

/** Tulisan dipecah per kata; spasi dan baris barunya tetap */
export const PerKata = ({ isi }: { isi: string }) => {
  let i = 0;
  return isi.split(/(\s+)/).map((k, n) => (k.trim() ? <span key={n} className='kv-kata' style={{ '--i': i++ } as CSSProperties}>{k}</span> : k));
};

const berhenti = new WeakMap<Element, ReturnType<typeof setTimeout>>();
/** Memutar animasi elemen sebentar di kanvas studio */
export function putarAnimasi(id: string[]) {
  for (const el of document.querySelectorAll<HTMLElement>('.st-panggung .kv-hidup')) {
    if (!id.includes(el.closest<HTMLElement>('[data-el]')?.dataset.el || '')) continue;
    clearTimeout(berhenti.get(el));
    delete el.dataset.muncul;
    delete el.dataset.main;
    void el.offsetWidth; // tanpa ini animasinya tidak terulang
    el.dataset.muncul = 'sudah';
    el.dataset.main = '';
    berhenti.set(el, setTimeout(() => { delete el.dataset.muncul; delete el.dataset.main; }, 7000));
  }
}
