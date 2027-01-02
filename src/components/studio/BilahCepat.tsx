'use client';

import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, CopyPlus, Eye, EyeOff, Lock, LockOpen, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { HURUF } from '@/lib/susunan';
import { ubahElemen } from '@/lib/studio';
import { hurufTema } from '@/theme/huruf';
import { KELUARGA, NAMA_HURUF } from '@/theme/kit/hurufTempelan';
import { IkonTombol } from '../layout/editor-ui/kontrol';
import { useAksiBagian } from './aksiBagian';
import { useStudio } from './konteks';

/** Pilihan cepat di dekat elemen atau bagian yang diklik. Ukurannya tetap, tidak ikut perbesaran kanvas. */
export default function BilahCepat({ wadah, sasaran }: { wadah: RefObject<HTMLDivElement | null>; /** Yang ditempeli, dicari di dalam kanvas */ sasaran: string }) {
  const { terpilih } = useStudio();
  const ref = useRef<HTMLDivElement>(null);
  const elemen = terpilih.length > 0;
  const terkunci = terpilih.every((e) => e.kunci);

  // Tiap render, karena sasarannya bisa berpindah tanpa ada yang berubah di sini
  useLayoutEffect(() => {
    const [w, b] = [wadah.current!, ref.current!];
    const letakkan = () => {
      const r = [...w.querySelectorAll(sasaran)].at(-1)?.getBoundingClientRect();
      if (!r) return;
      const l = w.getBoundingClientRect();
      const [atas, bawah] = [r.top - l.top, r.bottom - l.top];
      const diAtas = atas - b.offsetHeight - (elemen ? 16 : 8);
      // Di bawah elemen ada gagang putar, dan di dasar kanvas ada pengatur perbesaran
      const diBawah = bawah + (terkunci ? 12 : 54);
      const y = diAtas >= 8 || !elemen ? Math.max(8, diAtas) : diBawah + b.offsetHeight <= w.clientHeight - 64 ? diBawah : 8;
      const x = Math.min(Math.max(8, r.left - l.left + r.width / 2 - b.offsetWidth / 2), w.clientWidth - b.offsetWidth - 8);
      b.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
      b.style.visibility = bawah < 0 || atas > w.clientHeight ? 'hidden' : 'visible';
    };
    letakkan();
    const pengamat = new ResizeObserver(letakkan);
    pengamat.observe(w);
    pengamat.observe(b);
    w.addEventListener('scroll', letakkan, { passive: true });
    return () => { pengamat.disconnect(); w.removeEventListener('scroll', letakkan); };
  });

  return (
    <div ref={ref} data-bilah className='absolute left-0 top-0 z-10 max-w-[calc(100%-16px)] rounded-xl bg-gray-900 shadow-lg' style={{ visibility: 'hidden' }}>
      {elemen ? <PilihanElemen /> : <PilihanBagian />}
    </div>
  );
}

function PilihanElemen() {
  const { data, terpilih, atur, ubah, hapus, gandakan } = useStudio();
  const [buka, setBuka] = useState(false);
  const e = terpilih[0];
  const huruf = terpilih.every((x) => x.jenis === 'teks' || x.jenis === 'fungsi') && 'huruf' in e ? e.huruf : undefined;
  const terkunci = terpilih.every((x) => x.kunci);
  const sembunyi = terpilih.every((x) => x.sembunyi);
  const adaTema = !!hurufTema(data.product?.productName);
  const sembunyikan = () => {
    atur({ sembunyi: !sembunyi });
    if (sembunyi) return void toast.dismiss('sembunyi');
    const id = terpilih.map((x) => x.id);
    // Yang tersembunyi tidak bisa diklik lagi di kanvas
    toast('Disembunyikan. Bisa ditampilkan lagi dari panel Lapisan.', { id: 'sembunyi', action: { label: 'Tampilkan', onClick: () => ubah((d) => ubahElemen(d, id, () => ({ sembunyi: undefined }))) } });
  };
  return (
    <>
      {huruf && buka && (
        <div role='group' aria-label='Pilih huruf' className='scrollbar-hide flex overflow-x-auto border-b border-white/10 px-1 lg:max-w-96 lg:flex-wrap'>
          {HURUF.filter((h) => adaTema || (h !== 'tema' && h !== 'isi')).map((h) => (
            <button key={h} type='button' aria-pressed={huruf === h} onClick={() => atur({ huruf: h })} style={{ fontFamily: KELUARGA[h] }}
              className={`min-h-11 flex-shrink-0 whitespace-nowrap rounded-lg px-3 text-base ${huruf === h ? 'bg-pink-500/20 text-pink-300' : 'text-gray-200 hover:bg-white/10'}`}>{NAMA_HURUF[h]}</button>
          ))}
        </div>
      )}
      <div role='toolbar' aria-label='Pilihan elemen' className='flex w-max items-center'>
        {huruf && (
          <button type='button' onClick={() => setBuka(!buka)} aria-expanded={buka} aria-label={`Ubah huruf, sekarang ${NAMA_HURUF[huruf]}`} title='Ubah huruf' className='flex min-h-11 items-center gap-1 rounded-xl pl-3 pr-2 text-base text-gray-200 hover:bg-white/10'>
            <span className='max-w-28 truncate' style={{ fontFamily: KELUARGA[huruf] }}>{NAMA_HURUF[huruf]}</span><ChevronDown size={16} aria-hidden='true' className={buka ? 'rotate-180' : ''} />
          </button>
        )}
        <IkonTombol ikon={CopyPlus} label='Gandakan' onClick={gandakan} />
        <IkonTombol ikon={terkunci ? Lock : LockOpen} label={terkunci ? 'Buka kunci' : 'Kunci'} aktif={terkunci} onClick={() => atur({ kunci: !terkunci })} />
        <IkonTombol ikon={sembunyi ? EyeOff : Eye} label={sembunyi ? 'Tampilkan' : 'Sembunyikan'} aktif={sembunyi} onClick={sembunyikan} />
        <IkonTombol ikon={Trash2} label='Hapus' merah mati={terkunci} onClick={hapus} />
      </div>
    </>
  );
}

function PilihanBagian() {
  const { dok, aktif, lihatBagian } = useStudio();
  const aksi = useAksiBagian();
  const i = dok.bagian.indexOf(aktif);
  const geser = (ke: number) => { aksi.pindah(aktif.id, ke); lihatBagian(aktif.id); };
  return (
    <div role='toolbar' aria-label={`Pilihan ${aktif.nama}`} className='flex w-max items-center'>
      <IkonTombol ikon={ArrowUp} label='Naikkan bagian' mati={!i} onClick={() => geser(i - 1)} />
      <IkonTombol ikon={ArrowDown} label='Turunkan bagian' mati={i === dok.bagian.length - 1} onClick={() => geser(i + 1)} />
      <IkonTombol ikon={CopyPlus} label='Gandakan bagian' onClick={() => aksi.gandakan(aktif)} />
      <IkonTombol ikon={aktif.kunci ? Lock : LockOpen} label={aktif.kunci ? 'Buka kunci bagian' : 'Kunci bagian'} aktif={!!aktif.kunci} onClick={() => aksi.kunci(aktif)} />
      <IkonTombol ikon={aktif.sembunyi ? EyeOff : Eye} label={aktif.sembunyi ? 'Tampilkan bagian' : 'Sembunyikan bagian'} aktif={!!aktif.sembunyi} onClick={() => aksi.sembunyikan(aktif)} />
      <IkonTombol ikon={Trash2} label='Hapus bagian' merah mati={!aksi.bisaHapus(aktif)} onClick={() => aksi.hapus(aktif)} />
    </div>
  );
}
