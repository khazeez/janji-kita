'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2, Plus } from 'lucide-react';
import KartuDesain, { kisiDesain } from '@/components/dashboard/KartuDesain';
import Mulai from '@/components/dashboard/Mulai';
import PerluDikerjakan from '@/components/dashboard/PerluDikerjakan';
import TerbitDariDaftar from '@/components/dashboard/TerbitDariDaftar';
import UndanganAktif from '@/components/dashboard/UndanganAktif';
import { useDesain } from '@/components/dashboard/useDesain';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { primaryButton } from '@/components/layout/dashboard-ui/styles';
import { terakhirDiubah } from '@/lib/desain';
import { invitationState } from '@/lib/invitationState';

export default function Beranda() {
  const { user, desain, memuat, gagal, sibuk, ulang } = useDesain();
  const [terbit, setTerbit] = useState<string>();
  if (memuat) return <Loader2 aria-label='Memuat dashboard' className='mx-auto my-32 h-8 w-8 animate-spin text-pink-500' />;
  // Gagal dimuat jangan disamakan dengan belum punya desain
  if (gagal || !desain) return <LoadError message='Desainmu gagal dimuat.' busy={sibuk} onRetry={ulang} />;
  const nama = String(user?.user_metadata?.full_name || user?.email?.split('@')[0] || '').split(' ')[0];
  const terbaru = [...desain].sort((a, b) => Date.parse(terakhirDiubah(b)) - Date.parse(terakhirDiubah(a))).slice(0, 5);
  const aktif = desain.filter((d) => invitationState(d) === 'active');
  const diterbitkan = desain.find((d) => d.invitationId === terbit);
  return (
    <div className='space-y-12'>
      <div className='flex flex-wrap items-center justify-between gap-4'>
        <h1>Halo, {nama}</h1>
        <Link href='/create' className={primaryButton}><Plus size={18} aria-hidden='true' /> Buat desain baru</Link>
      </div>
      <PerluDikerjakan desain={desain} />
      {aktif.length > 0 && <UndanganAktif desain={aktif} />}
      {terbaru.length > 0 && (
        <section>
          <div className='mb-4 flex items-baseline justify-between gap-4'><h2 className='judul text-2xl'>Terakhir dikerjakan</h2><Link href='/dashboard/designs' className='flex min-h-11 items-center text-sm font-semibold text-pink-400'>Semua desain</Link></div>
          <ul className={kisiDesain}>{terbaru.map((d) => <KartuDesain key={d.invitationId} data={d} onTerbit={() => setTerbit(d.invitationId)} />)}</ul>
        </section>
      )}
      <section>
        <h2 className='judul mb-4 text-2xl'>{terbaru.length ? 'Mulai yang baru' : 'Mulai dari mana?'}</h2>
        <Mulai />
        <p className='mt-5 text-sm text-gray-400'>Mau gaya lain? <Link href='/dashboard/catalogue' className='font-semibold text-pink-400'>Jelajahi template</Link></p>
      </section>
      {diterbitkan && <TerbitDariDaftar data={diterbitkan} onClose={() => setTerbit(undefined)} />}
    </div>
  );
}
