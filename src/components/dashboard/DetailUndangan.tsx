'use client';

import { useEffect, useState } from 'react';
import { useGuests } from '@/hooks/useData';
import { acaraTerdekat, hitungMundur } from '@/lib/desain';
import { formatEventDate, formatEventTime } from '@/lib/eventTime';
import { eventName } from '@/lib/invitation';
import type { AllInvitationData } from '@/types/interface';

/** Waktu sekarang, diperbarui tiap setengah menit untuk hitung mundur */
export function useKini() {
  const [kini, setKini] = useState(() => Date.now());
  useEffect(() => {
    const jam = setInterval(() => setKini(Date.now()), 30000);
    return () => clearInterval(jam);
  }, []);
  return kini;
}

export function AcaraSingkat({ data: d, kini }: { data: AllInvitationData; kini: number }) {
  const acara = acaraTerdekat(d, kini);
  if (!acara) return <p>Tanggal acara belum diisi</p>;
  return <><p className='text-gray-300'>{eventName(acara)}, {formatEventDate(acara.startTime)}, {formatEventTime(acara.startTime, acara.endTime)}</p>{acara.location && <p className='truncate'>{acara.location}</p>}</>;
}

export function Mundur({ data: d, kini }: { data: AllInvitationData; kini: number }) {
  const acara = acaraTerdekat(d, kini);
  if (!acara) return null;
  const { utama, rinci } = hitungMundur(acara.startTime, kini);
  return <p><span className='judul block text-2xl leading-tight text-pink-400 lg:text-3xl'>{utama}</span>{rinci && <span className='text-sm text-gray-400'>{rinci}</span>}</p>;
}

export function AngkaTamu({ data: d }: { data: AllInvitationData }) {
  const { data: tamu, error } = useGuests(d.invitationId);
  const diundang = tamu?.filter((t) => !t.isWalkIn);
  const jumlah = (n?: number) => (error ? '-' : n === undefined ? '…' : n.toLocaleString('id-ID'));
  const angka = [
    ['Diundang', jumlah(diundang?.length)],
    ['Akan hadir', jumlah(diundang?.reduce((n, t) => n + (t.rsvpStatus === 'ATTENDING' ? t.rsvpPax || 0 : 0), 0))],
    ['Belum jawab', jumlah(diundang?.filter((t) => t.rsvpStatus === 'PENDING').length)],
    ['Kali dibuka', (d.viewCount || 0).toLocaleString('id-ID')],
  ];
  return (
    <dl className='grid grid-cols-4 gap-x-3 lg:flex lg:gap-x-10'>
      {angka.map(([nama, n]) => <div key={nama} className='flex flex-col'><dt className='order-last text-xs sm:text-sm text-gray-400'>{nama}</dt><dd className='text-xl font-semibold tabular-nums'>{n}</dd></div>)}
    </dl>
  );
}
