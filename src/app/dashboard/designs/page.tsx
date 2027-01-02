'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2, Plus } from 'lucide-react';
import KartuDesain, { asalDesain, kisiDesain } from '@/components/dashboard/KartuDesain';
import TerbitDariDaftar from '@/components/dashboard/TerbitDariDaftar';
import { useDesain } from '@/components/dashboard/useDesain';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { field, primaryButton, rows, tab, tabs } from '@/components/layout/dashboard-ui/styles';
import { useSharedInvitations } from '@/hooks/useData';
import { namaDesain, STATUS, terakhirDiubah } from '@/lib/desain';
import { invitationState } from '@/lib/invitationState';

const URUT = { ubah: 'Terakhir diubah', buat: 'Terbaru dibuat', nama: 'Nama' };
export default function DesainSaya() {
  const { user, desain, memuat, gagal, sibuk, ulang } = useDesain();
  const { data: bersama = [] } = useSharedInvitations(user?.id);
  const [cari, setCari] = useState('');
  const [status, setStatus] = useState<keyof typeof STATUS | ''>('');
  const [urut, setUrut] = useState<keyof typeof URUT>('ubah');
  const [terbit, setTerbit] = useState<string>();
  if (memuat) return <Loader2 aria-label='Memuat desain' className='mx-auto my-32 h-8 w-8 animate-spin text-pink-500' />;
  if (gagal || !desain) return <LoadError message='Desainmu gagal dimuat.' busy={sibuk} onRetry={ulang} />;
  const q = cari.trim().toLowerCase();
  const tampil = desain.filter((d) => (!status || invitationState(d) === status) && `${namaDesain(d)} ${asalDesain(d)} ${d.invitationUrl}`.toLowerCase().includes(q))
    .sort((a, b) => (urut === 'nama' ? namaDesain(a).localeCompare(namaDesain(b), 'id') : urut === 'buat' ? Date.parse(b.createdAt) - Date.parse(a.createdAt) : Date.parse(terakhirDiubah(b)) - Date.parse(terakhirDiubah(a))));
  const diterbitkan = desain.find((d) => d.invitationId === terbit);
  return (
    <div>
      <div className='mb-6 flex items-center justify-between gap-4'><h1>Desain saya</h1><Link href='/create' className={primaryButton}><Plus size={18} aria-hidden='true' /> Buat</Link></div>
      {desain.length > 0 && (
        <div className='mb-8 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
          <div role='group' aria-label='Status' className={tabs}>
            {(['', 'draft', 'active', 'expired'] as const).map((s) => <button key={s} onClick={() => setStatus(s)} aria-pressed={status === s} className={tab(status === s)}>{s ? STATUS[s] : 'Semua'}</button>)}
          </div>
          <div className='flex gap-2'>
            <input type='search' aria-label='Cari desain' placeholder='Cari desain' value={cari} onChange={(e) => setCari(e.target.value)} className={`${field} min-w-0 flex-1 lg:w-56`} />
            <select aria-label='Urutkan' value={urut} onChange={(e) => setUrut(e.target.value as keyof typeof URUT)} className={`${field} min-w-0 px-3!`}>{Object.entries(URUT).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
          </div>
        </div>
      )}
      {!desain.length ? (
        <div className='py-16 text-center'><p className='judul text-2xl'>Belum ada desain</p><p className='mb-6 mt-2 text-gray-400'>Buat sebanyak yang kamu mau. Kredit baru dipakai saat undangannya diaktifkan.</p><Link href='/create' className={`${primaryButton} mx-auto w-fit`}>Buat desain</Link></div>
      ) : tampil.length ? <ul className={kisiDesain}>{tampil.map((d) => <KartuDesain key={d.invitationId} data={d} onTerbit={() => setTerbit(d.invitationId)} />)}</ul>
        : <p className='py-16 text-center text-gray-400'>Tidak ada desain yang cocok.</p>}
      {bersama.length > 0 && (
        <section className='mt-14'>
          <h2 className='judul mb-2 text-2xl'>Dibagikan ke kamu</h2>
          <ul className={rows}>{bersama.map((b) => <li key={b.invitationId} className='flex items-center justify-between gap-4 py-3'><span className='min-w-0'><span className='block truncate font-semibold'>{b.title}</span><span className='text-sm text-gray-400'>{b.themeName}</span></span><Link href={`/invitation/${b.invitationId}/preview`} className='flex min-h-11 items-center font-semibold text-pink-400'>Edit</Link></li>)}</ul>
        </section>
      )}
      {diterbitkan && <TerbitDariDaftar data={diterbitkan} onClose={() => setTerbit(undefined)} />}
    </div>
  );
}
