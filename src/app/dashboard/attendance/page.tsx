'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Download, Loader2, Search } from 'lucide-react';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { field, primaryButton, quietButton, rows, tab, tabs } from '@/components/layout/dashboard-ui/styles';
import { useCurrentUser, useGuestBook, useUserInvitations } from '@/hooks/useData';
import { invitationTitle } from '@/lib/invitation';
import type { GuestBook } from '@/types/interface';

const ANSWERS: Record<string, { label: string; style: string }> = {
  ATTENDING: { label: 'Hadir', style: 'text-green-400' },
  MAYBE: { label: 'Ragu-ragu', style: 'text-yellow-400' },
  NOT_ATTENDING: { label: 'Tidak hadir', style: 'text-red-400' },
};
const FILTERS = [
  { key: 'ALL', label: 'Semua' },
  { key: 'MESSAGE', label: 'Ada ucapan' },
  { key: 'ATTENDING', label: 'Hadir' },
  { key: 'MAYBE', label: 'Ragu-ragu' },
  { key: 'NOT_ATTENDING', label: 'Tidak hadir' },
] as const;
type Filter = (typeof FILTERS)[number]['key'];

const matches = (g: GuestBook, filter: Filter) =>
  filter === 'ALL' || (filter === 'MESSAGE' ? !!g.message?.trim() : g.attendanceStatus === filter);
const people = (list: GuestBook[]) => list.reduce((sum, g) => sum + (g.guestCount || 0), 0);
const answerOf = (g: GuestBook) => {
  const { label, style } = ANSWERS[g.attendanceStatus] || { label: '–', style: 'text-gray-400' };
  return { style, text: g.attendanceStatus !== 'NOT_ATTENDING' && g.guestCount ? `${label} (${g.guestCount})` : label };
};
const timeOf = (g: GuestBook) => new Date(g.createdAt).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export default function GreetingsPage() {
  return (
    <Suspense>
      <Greetings />
    </Suspense>
  );
}

function Greetings() {
  const { data: user, isLoading: loadingUser } = useCurrentUser();
  const { data: invitations, error: invitationsError, isLoading: loadingInvitations, isValidating, mutate: reloadInvitations } = useUserInvitations(user?.id);
  const [pickedId, setPickedId] = useState(useSearchParams().get('inv') || '');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('ALL');

  const invitation = invitations?.find((i) => i.invitationId === pickedId) || invitations?.[0];
  const { data: book, error, isLoading, isValidating: isReloading, mutate } = useGuestBook(invitation?.invitationId);

  if (loadingUser || loadingInvitations) {
    return <Loader2 aria-label='Memuat ucapan' className='mx-auto my-32 h-8 w-8 animate-spin text-pink-500' />;
  }
  if (invitationsError || !invitations) {
    return <LoadError message='Daftar undangan gagal dimuat.' busy={isValidating} onRetry={() => reloadInvitations()} />;
  }
  if (!invitation) {
    return (
      <div className='py-24 text-center'>
        <h1 className='text-xl font-bold'>Belum ada undangan</h1>
        <p className='mb-6 mt-2 text-sm text-gray-400'>Ucapan dari tamu muncul di sini setelah undanganmu disebar.</p>
        <Link href='/create' className={`${primaryButton} mx-auto w-fit`}>Buat undangan</Link>
      </div>
    );
  }

  // Yang terbaru di atas
  const entries = ([...(book?.data || [])] as GuestBook[]).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  // Satu tamu bisa menulis beberapa kali. Yang dihitung jawaban terakhirnya.
  const answers = [...new Map([...entries].reverse().map((g) => [g.guestName.trim().toLowerCase(), g])).values()];
  const answered = (status: string) => answers.filter((g) => g.attendanceStatus === status);
  const stats = [
    { label: 'Ucapan', value: entries.filter((g) => matches(g, 'MESSAGE')).length, note: `dari ${answers.length} tamu` },
    { label: 'Hadir', value: answered('ATTENDING').length, note: `${people(answered('ATTENDING'))} orang` },
    { label: 'Ragu-ragu', value: answered('MAYBE').length, note: `${people(answered('MAYBE'))} orang` },
    { label: 'Tidak hadir', value: answered('NOT_ATTENDING').length, note: 'tamu' },
  ];

  const q = query.trim().toLowerCase();
  const visible = entries.filter((g) => matches(g, filter) && `${g.guestName} ${g.message || ''}`.toLowerCase().includes(q));

  const exportCsv = () => {
    const table = [
      ['Nama', 'Jawaban', 'Jumlah orang', 'Ucapan', 'Waktu'],
      ...visible.map((g) => [
        g.guestName, ANSWERS[g.attendanceStatus]?.label || '', String(g.guestCount ?? ''), g.message || '', new Date(g.createdAt).toLocaleString('id-ID'),
      ]),
    ];
    // Isinya ditulis tamu: awalan seperti "=" jangan sampai dijalankan Excel sebagai rumus
    const cell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;
    const link = document.createElement('a');
    // \uFEFF supaya Excel membaca huruf khusus dan emoji dengan benar
    link.href = URL.createObjectURL(new Blob(['\uFEFF', table.map((row) => row.map(cell).join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' }));
    link.download = `ucapan-${invitation.invitationUrl}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };

  return (
    <div className='mx-auto max-w-4xl space-y-8 pb-8'>
      <div>
        <Link href={`/dashboard/guests?inv=${invitation.invitationId}`} className={`${quietButton} -ml-2 mb-1 w-fit`}><ArrowLeft size={16} aria-hidden='true' /> Tamu</Link>
        <div className='flex flex-col justify-between gap-3 sm:flex-row sm:items-center'>
          <div>
            <h1 className='text-xl font-bold lg:text-2xl'>Ucapan</h1>
            <p className='mt-1 text-sm text-gray-400'>Doa dan jawaban yang ditulis tamu di undanganmu.</p>
          </div>
          <select aria-label='Pilih undangan' value={invitation.invitationId} onChange={(e) => setPickedId(e.target.value)} className={`${field} font-semibold sm:max-w-72`}>
            {invitations.map((i) => <option key={i.invitationId} value={i.invitationId}>{invitationTitle(i)}</option>)}
          </select>
        </div>
      </div>

      {error && !book ? (
        <LoadError message='Ucapan gagal dimuat.' busy={isReloading} onRetry={() => mutate()} />
      ) : isLoading ? (
        <Loader2 aria-label='Memuat ucapan' className='mx-auto my-20 h-7 w-7 animate-spin text-pink-500' />
      ) : entries.length === 0 ? (
        <div className='py-16 text-center'>
          <p className='judul text-3xl'>Belum ada ucapan</p>
          <p className='mt-2 text-sm text-gray-400'>Begitu tamu mengisi RSVP di undangan, tulisannya langsung muncul di sini.</p>
        </div>
      ) : (
        <>
          <dl className='grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4'>
            {stats.map((s) => (
              <div key={s.label} className='coret flex flex-col bg-(--lembar) px-4 py-3.5 sm:px-5 sm:py-4'>
                <dt className='mt-1.5 text-sm font-medium leading-snug'>{s.label}</dt>
                <dd className='judul order-first text-4xl leading-none tabular-nums sm:text-5xl'>{s.value}</dd>
                <dd className='text-xs text-gray-400'>{s.note}</dd>
              </div>
            ))}
          </dl>

          <section aria-label='Daftar ucapan'>
            <div className='mb-2 flex items-center gap-2'>
              <div className='relative min-w-0 flex-1'>
                <Search size={16} aria-hidden='true' className='absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400' />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder='Cari ucapan' aria-label='Cari ucapan' className={`${field} w-full pl-9! pr-2!`} />
              </div>
              <button onClick={exportCsv} disabled={visible.length === 0} className={quietButton}><Download size={16} aria-hidden='true' /> Unduh</button>
            </div>
            <div role='group' aria-label='Saring ucapan' className={tabs}>
              {FILTERS.map((f) => (
                <button key={f.key} onClick={() => setFilter(f.key)} aria-pressed={filter === f.key} className={tab(filter === f.key)}>
                  {f.label} ({entries.filter((g) => matches(g, f.key)).length})
                </button>
              ))}
            </div>

            {visible.length === 0 ? (
              <p role='status' className='py-12 text-center text-sm text-gray-400'>Tidak ada ucapan yang cocok.</p>
            ) : (
              <>
                {/* Kolomnya sama dengan baris di bawahnya; di HP isinya bertumpuk */}
                <div aria-hidden='true' className='hidden grid-cols-[11rem_minmax(0,1fr)_7rem_7.5rem] gap-6 border-b-2 border-(--tinta) pb-2 pt-4 text-sm font-semibold sm:grid'>
                  <span>Nama</span><span>Ucapan</span><span>Jawaban</span><span className='text-right'>Waktu</span>
                </div>
                <ul className={rows}>
                  {visible.map((g) => {
                    const answer = answerOf(g);
                    return (
                      <li key={g.guestId} className='grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-1 py-4 sm:grid-cols-[11rem_minmax(0,1fr)_7rem_7.5rem] sm:gap-6'>
                        <p className='font-semibold wrap-anywhere'>{g.guestName}</p>
                        <p className={`order-3 col-span-2 whitespace-pre-line leading-relaxed wrap-anywhere sm:order-none sm:col-span-1 sm:text-sm ${g.message ? '' : 'text-sm text-gray-400'}`}>{g.message || 'Tanpa ucapan'}</p>
                        <p className={`text-right text-sm font-medium sm:text-left ${answer.style}`}>{answer.text}</p>
                        <p className='order-4 col-span-2 text-xs text-gray-400 sm:order-none sm:col-span-1 sm:pt-0.5 sm:text-right'>{timeOf(g)}</p>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}
