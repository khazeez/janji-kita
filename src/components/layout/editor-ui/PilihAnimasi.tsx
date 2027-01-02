'use client';

import { Lock, Play } from 'lucide-react';
import { beriTahuTerkunci } from '@/components/studio/terkunci';
import { daftarAnimasi, LAMA, type Animasi, type KelompokAnimasi } from '@/lib/animasi';
import { NAMA_TINGKAT, terbuka, type Tingkat } from '@/lib/tingkat';
import { Penggeser } from './kontrol';

/** Daftar nama animasi; yang belum terbuka memberi tahu tingkatnya */
export function DaftarAnimasi({ label, kelompok, nilai, tingkat, kosong, kata = true, onUbah }: {
  label: string; kelompok: KelompokAnimasi; nilai?: string; tingkat?: Tingkat; kosong?: string; kata?: boolean; onUbah: (id?: string) => void;
}) {
  const kelas = (aktif: boolean) => `flex min-h-11 w-full min-w-0 flex-col justify-center rounded-lg px-3 py-1 text-left text-sm ${aktif ? 'bg-pink-500/20 font-semibold text-pink-400' : 'hover:bg-white/10'}`;
  return (
    <div role='group' aria-label={label}>
      <h4 className='mb-1 text-sm text-gray-400'>{label}</h4>
      <div className='grid grid-cols-2 lg:-mx-3 gap-x-1'>
        {kosong && <button type='button' aria-pressed={!nilai} onClick={() => onUbah()} className={kelas(!nilai)}>{kosong}</button>}
        {daftarAnimasi(kelompok).filter(([id]) => kata || id !== 'kata').map(([id, j]) => {
          // Tingkat akun belum diketahui: dianggap Free
          const buka = terbuka(j.tingkat, tingkat || 'bronze');
          return (
            <button key={id} type='button' aria-pressed={nilai === id} onClick={() => (buka || nilai === id ? onUbah(id) : beriTahuTerkunci(`Animasi ${j.nama}`, j.tingkat))} className={kelas(nilai === id)}>
              {j.nama}
              {!buka && <span className='flex items-center gap-1 text-xs font-normal text-gray-400'><Lock size={11} role='img' aria-label='Terkunci' /> {NAMA_TINGKAT[j.tingkat]}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Animasi satu elemen: saat muncul dan yang bergerak terus */
export default function PilihAnimasi({ a, tingkat, kata, onUbah, onPutar }: { a: Animasi; tingkat?: Tingkat; kata: boolean; onUbah: (a: Partial<Animasi>, kunci?: string) => void; onPutar?: () => void }) {
  return (
    <div className='space-y-4'>
      <div>
        <DaftarAnimasi label='Saat muncul' kelompok='masuk' kosong='Tanpa' kata={kata} nilai={a.masuk} tingkat={tingkat} onUbah={(id) => onUbah(id ? { masuk: id as Animasi['masuk'] } : { masuk: undefined, lama: undefined, jeda: undefined })} />
        {a.masuk && (
          <>
            <Detik label='Lama' nilai={a.lama ?? LAMA} min={0.2} maks={4} onUbah={(lama) => onUbah({ lama }, 'lama')} />
            <Detik label='Tunggu' nilai={a.jeda ?? 0} min={0} maks={6} onUbah={(jeda) => onUbah({ jeda }, 'jeda')} />
          </>
        )}
      </div>
      <div>
        <DaftarAnimasi label='Bergerak terus' kelompok='gerak' kosong='Diam' nilai={a.gerak} tingkat={tingkat} onUbah={(id) => onUbah(id ? { gerak: id as Animasi['gerak'] } : { gerak: undefined, laju: undefined })} />
        {a.gerak && <Penggeser label='Kecepatan' nilai={(a.laju ?? 1) * 100} min={25} maks={300} langkah={25} satuan='%' onUbah={(n) => onUbah({ laju: n / 100 }, 'laju')} />}
      </div>
      {onPutar && (a.masuk || a.gerak) && <button type='button' onClick={onPutar} className='flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white/10 text-sm font-semibold hover:bg-white/20'><Play size={17} aria-hidden='true' /> Putar</button>}
    </div>
  );
}

const Detik = ({ label, nilai, min, maks, onUbah }: { label: string; nilai: number; min: number; maks: number; onUbah: (n: number) => void }) => (
  <label className='flex min-h-11 items-center gap-3 text-sm text-gray-300'>
    <span className='w-24 flex-shrink-0'>{label}</span>
    <input type='range' min={min} max={maks} step={0.1} value={nilai} onChange={(e) => onUbah(Number(e.target.value))} className='h-11 min-w-0 flex-1 cursor-pointer accent-pink-500' />
    <span className='w-14 flex-shrink-0 text-right tabular-nums'>{nilai.toLocaleString('id-ID', { maximumFractionDigits: 1 })} dtk</span>
  </label>
);
