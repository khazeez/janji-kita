'use client';

import Link from 'next/link';
import { acaraTerdekat, hitungMundur, namaDesain } from '@/lib/desain';
import type { AllInvitationData } from '@/types/interface';
import { useKini } from './DetailUndangan';
import { kisiDesain, useLebar } from './KartuDesain';
import { Online } from './Lencana';
import Sampul from './Sampul';

const TAMPIL = 5;

function Pratinjau({ data: d, kini }: { data: AllInvitationData; kini: number }) {
  const [ref, lebar] = useLebar();
  const acara = acaraTerdekat(d, kini);
  const { utama, rinci } = acara ? hitungMundur(acara.startTime, kini) : { utama: '', rinci: '' };
  return (
    <li className='relative min-w-0'>
      <div ref={ref} className='relative aspect-[7/10] overflow-hidden rounded-lg bg-(--teduh)'>{lebar > 0 && <div aria-hidden='true'><Sampul data={d} lebar={lebar} /></div>}<Online diSampul /></div>
      {/* Tautannya menutupi seluruh kartu, karena sampul kanvas bisa memuat tombol */}
      <h3 className='mt-3 truncate font-semibold'><Link href={`/dashboard/published#${d.invitationId}`} className='after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-pink-600'>{namaDesain(d)}</Link></h3>
      {utama && <p className='text-sm font-semibold text-pink-400'>{rinci ? `${utama} lagi` : utama}</p>}
    </li>
  );
}

/** Undangan yang sedang terbit di Beranda, acara yang paling dekat lebih dulu. Detailnya di halaman Undangan terbit. */
export default function UndanganAktif({ desain }: { desain: AllInvitationData[] }) {
  const kini = useKini();
  // Yang belum lewat lebih dulu, lalu yang sudah lewat atau belum bertanggal
  const urutan = (d: AllInvitationData) => { const t = Date.parse(acaraTerdekat(d, kini)?.startTime || ''); return t > kini ? t : Infinity; };
  const urut = desain.map((d) => [urutan(d), d] as const).sort(([a], [b]) => (a === b ? 0 : a - b)).map(([, d]) => d);
  return (
    <section>
      <div className='mb-4 flex items-baseline justify-between gap-4'><h2 className='judul text-2xl'>Undangan aktif</h2><Link href='/dashboard/published' className='flex min-h-11 items-center text-sm font-semibold text-pink-400'>Lihat detail</Link></div>
      <ul className={kisiDesain}>{urut.slice(0, TAMPIL).map((d) => <Pratinjau key={d.invitationId} data={d} kini={kini} />)}</ul>
    </section>
  );
}
