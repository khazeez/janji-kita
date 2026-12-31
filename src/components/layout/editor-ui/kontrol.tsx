'use client';

import { useId, useState, type ReactNode } from 'react';
import { Check, type LucideIcon } from 'lucide-react';
import { layarKanvas } from '@/lib/kanvasSusun';
import { HURUF, type Huruf } from '@/lib/susunan';
import { NAMA_HURUF } from '@/theme/kit/hurufTempelan';
import { inputClass } from './fields';

/** Label di kiri, pengaturnya di kanan */
export function Baris({ label, children, id }: { label: string; children: ReactNode; id?: string }) {
  return (
    <div className='flex min-h-11 items-center gap-3'>
      {id ? <label htmlFor={id} className='w-24 flex-shrink-0 text-sm text-gray-300'>{label}</label> : <span className='w-24 flex-shrink-0 text-sm text-gray-300'>{label}</span>}
      <div className='flex min-w-0 flex-1 items-center justify-end gap-1'>{children}</div>
    </div>
  );
}

export function Penggeser({ label, nilai, min, maks, langkah = 1, satuan = '', onUbah }: {
  label: string; nilai: number; min: number; maks: number; langkah?: number; satuan?: string; onUbah: (n: number) => void;
}) {
  const id = useId();
  return (
    <Baris label={label} id={id}>
      <input id={id} type='range' min={min} max={maks} step={langkah} value={nilai} onChange={(e) => onUbah(Number(e.target.value))} className='h-11 min-w-0 flex-1 cursor-pointer accent-pink-500' />
      <span className='w-11 flex-shrink-0 text-right text-sm tabular-nums text-gray-300'>{Math.round(nilai)}{satuan}</span>
    </Baris>
  );
}

export const IkonTombol = ({ ikon: Ikon, label, onClick, aktif, merah, mati }: { ikon: LucideIcon; label: string; onClick: () => void; aktif?: boolean; merah?: boolean; mati?: boolean }) => (
  <button
    type='button' onClick={onClick} disabled={mati} aria-label={label} title={label} aria-pressed={aktif}
    className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl disabled:opacity-30 ${aktif ? 'bg-pink-500/20 text-pink-300' : merah ? 'text-red-300 hover:bg-white/10' : 'text-gray-200 hover:bg-white/10'}`}
  ><Ikon size={19} aria-hidden='true' /></button>
);

const WARNA: [string, string][] = [
  ['#ffffff', 'Putih'], ['#f6efe2', 'Krem'], ['#f3c9cf', 'Merah muda'], ['#dfe8dc', 'Hijau muda'], ['#d9e4ef', 'Biru muda'], ['#e4b24a', 'Emas'], ['#c2543d', 'Bata'],
  ['#9b1c31', 'Merah tua'], ['#5b2a4a', 'Ungu tua'], ['#23566f', 'Biru laut'], ['#1f2d50', 'Biru tua'], ['#2f5d50', 'Hijau tua'], ['#5a3a22', 'Cokelat'], ['#1a1a1a', 'Hitam'],
];
const TEMA: [string, string][] = [['ink', 'Warna tulisan tema'], ['accent', 'Warna aksen tema']];

function warnaTema(nama: string) {
  const tema = layarKanvas()?.querySelector('.tema');
  return tema ? getComputedStyle(tema).getPropertyValue(`--${nama}`) : undefined;
}

/** Satu baris; pilihannya terbuka di bawahnya */
export function PilihWarna({ label, nilai, onUbah, tema = true, kosong = 'Asli' }: { label: string; nilai?: string; onUbah: (w?: string) => void; tema?: boolean; kosong?: string }) {
  const [buka, setBuka] = useState(false);
  const pilihan = tema ? [...TEMA, ...WARNA] : WARNA;
  const isi = nilai && (nilai.startsWith('#') ? nilai : warnaTema(nilai));
  return (
    <div>
      <button type='button' onClick={() => setBuka(!buka)} aria-expanded={buka} className='flex min-h-11 w-full items-center gap-3 text-left'>
        <span className='flex-1 text-sm text-gray-300'>{label}</span>
        <span className='text-sm text-gray-400'>{nilai ? '' : kosong}</span>
        <span className={`h-7 w-7 rounded-full border ${nilai ? 'border-white/40' : 'border-dashed border-white/40'}`} style={{ background: isi }} />
      </button>
      {buka && (
        <div role='group' aria-label={label} className='-ml-1.5 mb-2 flex flex-wrap'>
          {pilihan.map(([w, nama]) => (
            <button key={w} type='button' onClick={() => onUbah(w)} aria-label={nama} title={nama} aria-pressed={nilai === w} className='flex h-11 w-10 items-center justify-center'>
              <span className={`h-7 w-7 rounded-full border border-white/30 ${nilai === w ? 'outline-2 outline-offset-2 outline-pink-500' : ''}`} style={{ background: w.startsWith('#') ? w : warnaTema(w) }} />
            </button>
          ))}
          <label className='flex h-11 w-10 cursor-pointer items-center justify-center' title='Warna lain'>
            <span className='relative h-7 w-7 overflow-hidden rounded-full border border-white/30 bg-[conic-gradient(red,yellow,lime,aqua,blue,magenta,red)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pink-500'>
              <input type='color' aria-label={`${label}: warna lain`} value={nilai?.startsWith('#') ? nilai : '#e0166f'} onChange={(e) => onUbah(e.target.value)} className='absolute inset-0 h-full w-full cursor-pointer opacity-0' />
            </span>
          </label>
          {nilai && <button type='button' onClick={() => onUbah(undefined)} className='min-h-11 px-2 text-sm font-semibold text-gray-300 hover:text-white'>Kembalikan</button>}
        </div>
      )}
    </div>
  );
}

export function PilihHuruf({ label, nilai, onUbah, asli = true }: { label: string; nilai?: Huruf; onUbah: (h?: Huruf) => void; asli?: boolean }) {
  const id = useId();
  return (
    <Baris label={label} id={id}>
      <select id={id} value={nilai || ''} onChange={(e) => onUbah((e.target.value || undefined) as Huruf | undefined)} className={`${inputClass} min-h-11! py-2! [&>option]:bg-gray-900`}>
        {asli && <option value=''>Asli</option>}
        {HURUF.map((h) => <option key={h} value={h}>{NAMA_HURUF[h]}</option>)}
      </select>
    </Baris>
  );
}

export interface Kelompok { id: string; label: string; isi: ReactNode }

/** Desktop: semua kelompok berurutan. HP: satu kelompok per tab, supaya undangannya tetap terlihat. */
export function KelompokAtur({ kelompok, aktif, onAktif, isDesktop }: { kelompok: Kelompok[]; aktif: string; onAktif: (id: string) => void; isDesktop: boolean }) {
  if (isDesktop) {
    return (
      <div className='space-y-7'>
        {kelompok.map((k) => <section key={k.id} data-kelompok={k.id}><h3 className='mb-1 font-semibold text-white'>{k.label}</h3>{k.isi}</section>)}
      </div>
    );
  }
  const kini = kelompok.find((k) => k.id === aktif) || kelompok[0];
  return (
    <>
      <div role='group' aria-label='Yang diatur' className='scrollbar-hide -mx-4 flex gap-5 overflow-x-auto px-4'>
        {kelompok.map((k) => (
          <button key={k.id} type='button' onClick={() => onAktif(k.id)} aria-pressed={k === kini} className={`min-h-11 flex-shrink-0 border-b-2 text-sm font-semibold ${k === kini ? 'border-pink-500 text-white' : 'border-transparent text-gray-400'}`}>{k.label}</button>
        ))}
      </div>
      <div key={kini?.id} data-kelompok={kini?.id} className='max-h-[27dvh] overflow-y-auto overscroll-contain py-2'>{kini?.isi}</div>
    </>
  );
}

export const TombolSelesai = ({ onClick }: { onClick: () => void }) => (
  <button type='button' onClick={onClick} aria-label='Selesai' title='Selesai' className='flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl text-pink-400 hover:bg-white/10'><Check size={22} /></button>
);
