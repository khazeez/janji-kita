'use client';

import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { BagianKanvas, Elemen } from '@/lib/dokumen';
import { LATAR } from '@/lib/latar';
import { lb } from './bentuk';
import ElemenKanvas, { tinggiIkutIsi } from './Elemen';
import type { IsiKanvas } from './Fungsi';
import { geserTurun, tambahanTinggi } from './geser';
import './kanvas.css';
import './animasi.css';

/** Tujuan tombol navigasi bawah */
const TUJUAN: Record<string, string> = { acara: 'events', galeri: 'gallery', hadiah: 'gift', rsvp: 'rsvp' };
export const tujuanBagian = (b: BagianKanvas) => b.elemen.flatMap((e) => (e.jenis === 'fungsi' && !e.sembunyi && TUJUAN[e.fungsi] ? [TUJUAN[e.fungsi]] : []));

/** Pembuka dengan kain tirai menutup latarnya */
export const bertirai = (b: BagianKanvas) => !!b.pembuka && b.buka === 'tirai';

export function LatarKanvas({ latar, tirai }: { latar: BagianKanvas['latar']; tirai?: boolean }) {
  const warna = latar.warna2 ? `linear-gradient(${latar.warna}, ${latar.warna2})` : latar.warna;
  if (tirai) return <div className='kv-latar' aria-hidden='true'>{[0, 1].map((i) => <div key={i} className='kv-tirai' style={{ backgroundColor: latar.warna }} />)}</div>;
  const bawaan = latar.gambar ? LATAR[latar.gambar] : undefined;
  return (
    <div className='kv-latar' aria-hidden='true' style={{ background: warna }}>
      {latar.gambar && (bawaan?.ubin ? <div className='kv-latar' style={{ background: `url(${bawaan.src}) 0 0 / ${lb(bawaan.ubin / 3.6)}` }} /> : <img src={bawaan?.src || latar.gambar} alt='' decoding='async' draggable={false} style={latar.gambar.startsWith('/images/templat/') ? { objectFit: 'fill' } : undefined} />)}
      {latar.gambar && !!latar.tutup && <div className='kv-latar' style={{ background: warna, opacity: latar.tutup }} />}
    </div>
  );
}

const menempel = (e: Elemen, tinggi: number) => (e.jenis === 'aset' || e.jenis === 'gambar' || e.jenis === 'bentuk' ? ([e.y <= 1.5, e.y + e.t >= tinggi - 1.5] as const) : undefined);

interface Props {
  bagian: BagianKanvas;
  isi: IsiKanvas;
  /** Tinggi sebenarnya dari tulisan dan blok berfungsi, dalam satuan lb */
  onUkur?: (tinggi: Record<string, number>) => void;
  /** Elemen yang tulisannya sedang diketik, dan isiannya */
  ketik?: { id: string; isian: ReactNode };
  tanpaLatar?: boolean;
  /** Pembuka memenuhi layar setinggi apa pun: hiasan yang menempel di tepi atas dan bawah ikut ke tepi layarnya */
  lengket?: boolean;
  children?: ReactNode;
}

export default memo(function Bagian({ bagian, isi, onUkur, ketik, tanpaLatar, lengket, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [tinggi, setTinggi] = useState<Record<string, number>>({});
  const diukur = useMemo(() => bagian.elemen.filter((e) => e.jenis === 'fungsi' || (onUkur && tinggiIkutIsi(e))).map((e) => e.id).join(), [bagian.elemen, onUkur]);

  const ukur = useCallback(() => {
    const kotak = ref.current;
    if (!kotak) return;
    // offsetHeight tidak terpengaruh putaran dan perbesaran kanvas
    const satuan = kotak.offsetWidth / 100;
    if (!satuan) return;
    const baru = Object.fromEntries(diukur.split(',').filter(Boolean).flatMap((id) => {
      const el = kotak.querySelector<HTMLElement>(`:scope > [data-el="${id}"]`);
      return el ? [[id, Math.round((el.offsetHeight / satuan) * 100) / 100]] : [];
    }));
    setTinggi((lama) => (JSON.stringify(lama) === JSON.stringify(baru) ? lama : baru));
  }, [diukur]);

  useEffect(() => {
    const kotak = ref.current;
    if (!kotak || !diukur) return;
    ukur();
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(kotak);
    diukur.split(',').forEach((id) => { const el = kotak.querySelector(`:scope > [data-el="${id}"]`); if (el) pengamat.observe(el); });
    return () => pengamat.disconnect();
  }, [diukur, ukur]);
  useEffect(() => onUkur?.(tinggi), [tinggi, onUkur]);

  return (
    <section ref={ref} className='kv-bagian' data-bagian-kanvas={bagian.id} data-tujuan={tujuanBagian(bagian).join(' ') || undefined} style={{ height: lb(bagian.tinggi + tambahanTinggi(bagian, tinggi)) }}>
      {!tanpaLatar && <LatarKanvas latar={bagian.latar} tirai={bertirai(bagian)} />}
      {bagian.elemen.map((e) => <ElemenKanvas key={e.id} e={e} isi={isi} geser={geserTurun(e, bagian.elemen, tinggi)} lengket={lengket ? menempel(e, bagian.tinggi) : undefined} penyunting={ketik?.id === e.id ? ketik.isian : undefined} />)}
      {children}
    </section>
  );
});
