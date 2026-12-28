'use client';

import { useState } from 'react';
import { CheckCircle, Minus, Plus, QrCode, RotateCcw, Search, UserPlus } from 'lucide-react';

export interface DemoGuest {
  name: string;
  group: string;
  pax: number;
  code: string;
  qr: string;
}
type Row = Omit<DemoGuest, 'qr' | 'code'> & { arrived: number | null };

const round = 'flex h-12 w-12 items-center justify-center rounded-full bg-gray-700 disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-white';

/** Tiruan halaman check-in penerima tamu. Datanya contoh dan tidak dikirim ke mana pun. */
export default function CheckinDemo({ guests }: { guests: DemoGuest[] }) {
  const start: Row[] = guests.map(({ name, group, pax }) => ({ name, group, pax, arrived: null }));
  const [rows, setRows] = useState(start);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<{ name: string; group: string; isNew: boolean } | null>(null);
  const [pax, setPax] = useState(1);
  const [notice, setNotice] = useState('');

  const arrived = rows.filter((r) => r.arrived);
  const people = arrived.reduce((sum, r) => sum + (r.arrived || 0), 0);
  const next = guests.find((g) => !rows.find((r) => r.name === g.name)?.arrived);
  const found = rows.filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase()));

  const open = (row: { name: string; group: string; pax: number }, isNew = false) => {
    setSelected({ name: row.name, group: row.group, isNew });
    setPax(row.pax);
    setNotice('');
  };
  const checkIn = () => {
    if (!selected) return;
    setRows(
      selected.isNew
        ? [{ name: selected.name, group: selected.group, pax, arrived: pax }, ...rows]
        : rows.map((r) => (r.name === selected.name ? { ...r, arrived: pax } : r))
    );
    setNotice(`${selected.name} • ${pax} orang`);
    setSelected(null);
    setQuery('');
  };
  const reset = () => {
    setRows(start);
    setNotice('');
    setQuery('');
    setSelected(null);
  };

  return (
    <div className='relative mx-auto w-full max-w-[540px] lg:h-[640px]'>
      {/* Kartu QR tamu berikutnya */}
      <div className='relative z-10 mx-auto -mb-6 w-60 -rotate-3 rounded-2xl bg-white p-4 text-center text-[#2a0b26] shadow-[0_24px_50px_-16px_rgba(42,11,38,.45)] lg:absolute lg:-left-2 lg:top-24 lg:mb-0 lg:w-52 lg:-rotate-6'>
        {next ? (
          <>
            <p className='text-sm text-[#6b5566]'>Di depan meja sekarang</p>
            <p className='judul mt-1 text-2xl'>{next.name}</p>
            <div aria-hidden='true' className='mx-auto my-3 w-32' dangerouslySetInnerHTML={{ __html: next.qr }} />
            <button type='button' disabled={!!selected} onClick={() => open(next)} className='flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-pink-600 font-semibold text-white transition-colors hover:bg-pink-700 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600'>
              <QrCode size={18} aria-hidden='true' /> Pindai QR-nya
            </button>
          </>
        ) : (
          <>
            <p className='judul text-2xl'>Semua sudah datang</p>
            <button type='button' onClick={reset} className='mt-3 inline-flex min-h-12 items-center gap-2 font-semibold text-pink-700 underline underline-offset-4'>
              <RotateCcw size={16} aria-hidden='true' /> Ulangi dari awal
            </button>
          </>
        )}
      </div>

      {/* HP penerima tamu */}
      <div className='relative mx-auto h-[600px] w-full max-w-[310px] overflow-hidden rounded-[36px] border-[3px] border-gray-700 bg-gray-900 text-white shadow-[0_40px_70px_-20px_rgba(42,11,38,.6)] lg:absolute lg:right-0 lg:top-0 lg:mx-0 lg:h-[640px]'>
        <div className='flex h-full flex-col gap-3 px-4 pt-10 lg:pt-6'>
          <div className='flex items-end justify-between'>
            <p className='font-semibold'>Check-in Tamu</p>
            <p className='text-right text-xs text-gray-300'>
              <span className='text-3xl font-semibold text-white'>{people}</span> orang datang
              <br />{arrived.length} dari {rows.length} undangan
            </p>
          </div>
          <p role='status' className={notice ? 'rounded-xl bg-green-700 p-3 text-sm font-semibold' : 'sr-only'}>{notice}</p>
          <div className='relative'>
            <Search size={16} aria-hidden='true' className='absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400' />
            <input
              value={query} onChange={(e) => setQuery(e.target.value)} maxLength={30} placeholder='Lupa QR? Cari namanya' aria-label='Cari tamu contoh'
              className='min-h-12 w-full rounded-xl border border-gray-700 bg-gray-800 pl-10 pr-3 text-sm placeholder:text-gray-400 focus:outline-2 focus:outline-pink-500'
            />
          </div>
          <ul className='min-h-0 flex-1 divide-y divide-gray-800 overflow-y-auto'>
            {found.map((r) => (
              <li key={r.name}>
                <button type='button' disabled={!!r.arrived || !!selected} onClick={() => open(r)} className='flex min-h-14 w-full items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-pink-500'>
                  <span className='min-w-0'>
                    <span className='block truncate font-medium'>{r.name}</span>
                    <span className='block text-xs text-gray-400'>{r.group}</span>
                  </span>
                  {r.arrived && <span className='flex flex-shrink-0 items-center gap-1 text-sm text-green-400'><CheckCircle size={15} aria-hidden='true' /> {r.arrived} orang</span>}
                </button>
              </li>
            ))}
            {query.trim() && !found.length && (
              <li className='py-3'>
                <button type='button' onClick={() => open({ name: query.trim(), group: 'Tamu tambahan', pax: 1 }, true)} className='flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-gray-600 px-3 text-sm font-medium'>
                  <UserPlus size={16} className='flex-shrink-0' aria-hidden='true' /> <span className='truncate'>Catat {query.trim()}</span>
                </button>
              </li>
            )}
          </ul>
        </div>

        {selected && (
          <div role='group' aria-label={`Check-in ${selected.name}`} className='absolute inset-x-0 bottom-0 rounded-t-3xl bg-gray-800 p-5 text-center shadow-[0_-20px_40px_rgba(0,0,0,.5)]'>
            <p className='truncate text-xl font-semibold'>{selected.name}</p>
            <p className='text-sm text-gray-300'>Datang berapa orang?</p>
            <div className='my-4 flex items-center justify-center gap-5'>
              <button type='button' aria-label='Kurangi orang' disabled={pax <= 1} onClick={() => setPax(pax - 1)} className={round}><Minus size={18} /></button>
              <span className='w-10 text-4xl font-semibold tabular-nums'>{pax}</span>
              <button type='button' aria-label='Tambah orang' disabled={pax >= 9} onClick={() => setPax(pax + 1)} className={round}><Plus size={18} /></button>
            </div>
            <button type='button' onClick={checkIn} className='min-h-12 w-full rounded-xl bg-green-700 font-semibold hover:bg-green-600 focus-visible:outline-2 focus-visible:outline-white'>Check-in</button>
            <button type='button' onClick={() => setSelected(null)} className='mt-1 min-h-11 w-full text-sm text-gray-300'>Batal</button>
          </div>
        )}
      </div>
    </div>
  );
}
