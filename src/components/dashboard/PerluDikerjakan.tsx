'use client';

import Link from 'next/link';
import useSWR from 'swr';
import { rows } from '@/components/layout/dashboard-ui/styles';
import { acaraTerdekat } from '@/lib/desain';
import { invitationState } from '@/lib/invitationState';
import { requestJson } from '@/lib/requestJson';
import { tugasUndangan, type KabarTamu } from '@/lib/tugas';
import type { AllInvitationData, GuestBook } from '@/types/interface';
import type { Guest } from '@/types/guest';
import { useKini } from './DetailUndangan';

/** Undangan yang diperiksa tamunya, dan baris yang ditampilkan */
const PERIKSA = 3;
const TAMPIL = 5;
const ambil = <T,>(url: string) => requestJson<{ data: T[] }>(url).then((r) => r.data, () => undefined);

export default function PerluDikerjakan({ desain }: { desain: AllInvitationData[] }) {
  const kini = useKini();
  const jarak = (d: AllInvitationData) => { const t = Date.parse(acaraTerdekat(d, kini)?.startTime || ''); return t > kini ? t : Number.MAX_SAFE_INTEGER; };
  const urut = [...desain].sort((a, b) => jarak(a) - jarak(b));
  const ids = urut.filter((d) => invitationState(d) === 'active').slice(0, PERIKSA).map((d) => d.invitationId);
  const { data: kabar } = useSWR<Record<string, KabarTamu>>(ids.length ? ['tugas', ...ids] : null, async () =>
    Object.fromEntries(await Promise.all(ids.map(async (id) => {
      const [tamu, ucapan] = await Promise.all([ambil<Guest>(`/api/guests?invitationId=${id}`), ambil<GuestBook>(`/api/guest-book?invitationId=${id}`)]);
      return [id, { tamu, ucapan }] as const;
    }))));
  const semua = urut.flatMap((d) => tugasUndangan(d, kabar?.[d.invitationId], kini));
  const tugas = [...semua.filter((t) => t.penting), ...semua.filter((t) => !t.penting)].slice(0, TAMPIL);
  if (!tugas.length) return null;
  return (
    <section aria-labelledby='perlu-dikerjakan'>
      <h2 id='perlu-dikerjakan' className='judul mb-1 text-2xl'>Perlu dikerjakan</h2>
      <ul className={rows}>
        {tugas.map((t) => (
          <li key={t.id} className='flex items-center justify-between gap-4 py-2.5'>
            <p className='min-w-0 sm:flex sm:gap-3'><span className='block truncate font-semibold sm:w-48 sm:flex-shrink-0'>{t.undangan}</span><span className={t.penting ? 'text-yellow-300' : 'text-gray-300'}>{t.isi}</span></p>
            <Link href={t.href} aria-label={`${t.aksi}: ${t.undangan}, ${t.isi}`} className='flex min-h-11 flex-shrink-0 items-center text-sm font-semibold text-pink-400'>{t.aksi}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
