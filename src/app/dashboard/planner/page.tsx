'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { ClipboardList, Copy, Loader2 } from 'lucide-react';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { field } from '@/components/layout/dashboard-ui/styles';
import PlanForm from '@/components/planner/PlanForm';
import VendorList from '@/components/planner/VendorList';
import WriteLine from '@/components/planner/WriteLine';
import { BudgetList, RundownList, TaskList, clock, dueText, rundownText } from '@/components/planner/PlanLists';
import { useCurrentUser, useGuests, usePlan, useUserInvitations } from '@/hooks/useData';
import { CATEGORY_INFO, toCategory } from '@/lib/eventCategory';
import { toWibInput } from '@/lib/eventTime';
import { invitationTitle } from '@/lib/invitation';
import { buildTemplate, datedEvents, daysBetween, today, vendorTypes } from '@/lib/planTemplates';
import { requestJson, showError } from '@/lib/requestJson';
import type { AllInvitationData } from '@/types/interface';
import type { PlanInput, PlanItem, PlanKind } from '@/types/plan';

type TabKind = Exclude<PlanKind, 'LIMIT'>;

const TABS: { kind: TabKind; label: string; write: string; example: string; empty: string; fill: string }[] = [
  { kind: 'TASK', label: 'Tugas', write: 'Tulis tugas', example: 'Tulis: pesan kue besok', empty: 'Bingung mulai dari mana? Ini yang biasanya perlu disiapkan.', fill: 'Salin semua ke catatanku' },
  { kind: 'VENDOR', label: 'Vendor', write: '', example: '', empty: '', fill: '' },
  { kind: 'BUDGET', label: 'Budget', write: 'Tulis biaya', example: 'Tulis: dekorasi 5jt', empty: 'Biasanya uangnya terpakai untuk ini. Salin dulu, angkanya menyusul.', fill: 'Salin semua ke catatanku' },
  { kind: 'RUNDOWN', label: 'Rundown', write: 'Tulis kegiatan', example: 'Tulis: 08.00 akad nikah', empty: 'Ini susunan yang biasa dipakai. Jamnya bisa kamu geser nanti.', fill: 'Salin semua ke catatanku' },
];

export default function PlannerPage() {
  return (
    <Suspense>
      <Planner />
    </Suspense>
  );
}

function Planner() {
  const { data: user, isLoading: loadingUser } = useCurrentUser();
  const { data: invitations, error, isLoading, isValidating, mutate } = useUserInvitations(user?.id);
  const fromUrl = useSearchParams().get('inv') || '';
  const [pickedId, setPickedId] = useState(fromUrl);

  if (loadingUser || isLoading) return <Loader2 aria-label='Memuat planner' className='mx-auto my-32 h-8 w-8 animate-spin text-pink-500' />;
  if (error || !invitations) return <LoadError message='Daftar undangan gagal dimuat.' busy={isValidating} onRetry={() => mutate()} />;

  const invitation = invitations.find((i) => i.invitationId === pickedId) || invitations[0];
  if (!invitation) {
    return (
      <div className='space-y-4 p-12 text-center'>
        <ClipboardList className='mx-auto h-12 w-12 text-gray-500' aria-hidden='true' />
        <p className='text-gray-300'>Buat undangan dulu, nanti daftar tugasnya menyesuaikan tanggal acaramu.</p>
        <Link href='/create' className='inline-flex min-h-11 items-center rounded-xl bg-pink-600 px-6 font-semibold hover:bg-pink-500'>Buat undangan</Link>
      </div>
    );
  }

  return (
    <div className='mx-auto max-w-4xl pb-8'>
      <div className='flex flex-col justify-between gap-3 sm:flex-row sm:items-center'>
        <h1 className='text-xl font-bold lg:text-2xl'>Planner</h1>
        <select aria-label='Pilih acara' value={invitation.invitationId} onChange={(e) => setPickedId(e.target.value)} className={`${field} font-semibold sm:max-w-72`}>
          {invitations.map((i) => <option key={i.invitationId} value={i.invitationId}>{invitationTitle(i)}</option>)}
        </select>
      </div>
      <PlanBoard key={invitation.invitationId} invitation={invitation} />
    </div>
  );
}

function PlanBoard({ invitation }: { invitation: AllInvitationData }) {
  const { invitationId } = invitation;
  const { data: items, error, isLoading, isValidating, mutate } = usePlan(invitationId);
  const { data: guests = [] } = useGuests(invitationId);
  const [kind, setKind] = useState<TabKind>('TASK');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [freshIds, setFreshIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filling, setFilling] = useState(false);

  // Catatan baru bisa masuk ke bagian bawah kertas, jadi digulirkan sampai terlihat
  useEffect(() => {
    if (freshIds.length) document.getElementById(`catatan-${freshIds[0]}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [freshIds]);

  if (isLoading) return <Loader2 aria-label='Memuat planner' className='mx-auto my-32 h-8 w-8 animate-spin text-pink-500' />;
  if (error && !items) return <LoadError message='Planner gagal dimuat.' busy={isValidating} onRetry={() => mutate()} />;

  const all = items || [];
  const tab = TABS.find((t) => t.kind === kind)!;
  const rows = all.filter((i) => i.kind === kind);
  const category = toCategory(invitation.eventCategory);

  const firstEvent = datedEvents(invitation.invitationEvent)[0];
  const eventDate = firstEvent ? toWibInput(firstEvent.startTime).slice(0, 10) : '';
  const daysLeft = eventDate ? daysBetween(today(), eventDate) : null;

  const tasks = all.filter((i) => i.kind === 'TASK');
  const doneCount = tasks.filter((i) => i.doneAt).length;

  const invited = guests.filter((g) => !g.isWalkIn);
  const portions = invited.reduce((sum, g) => sum + (g.rsvpStatus === 'ATTENDING' ? g.rsvpPax || 0 : 0), 0);
  const waiting = invited.filter((g) => g.rsvpStatus === 'PENDING').length;

  const limit = all.find((i) => i.kind === 'LIMIT');
  const setDraft = (key: string, value: string) => setDrafts((d) => ({ ...d, [key]: value }));

  const add = async (inputs: PlanInput[], as: PlanKind = kind) => {
    try {
      await requestJson('/api/planner', 'POST', { invitationId, kind: as, items: inputs });
      const latest = await mutate();
      setFreshIds((latest || []).filter((i) => i.kind === as && !all.some((old) => old.planId === i.planId)).map((i) => i.planId));
      return true;
    } catch (err) {
      showError(err);
      return false;
    }
  };

  const save = async (item: PlanItem, input: Partial<PlanInput>) => {
    try {
      await requestJson(`/api/planner/${item.planId}`, 'PATCH', input);
      await mutate();
      return true;
    } catch (err) {
      showError(err);
      return false;
    }
  };

  const saveLimit = (amount: number) =>
    limit ? save(limit, { amount }) : add([{ title: 'Batas budget', amount }], 'LIMIT');

  /** Memilih vendor sekaligus mengisi pos budget-nya. Satu jenis cukup satu vendor. */
  const pickVendor = async (vendor: PlanItem) => {
    const mark = (item: PlanItem, done: boolean) => requestJson(`/api/planner/${item.planId}`, 'PATCH', { done });
    try {
      if (vendor.doneAt) {
        await mark(vendor, false);
        toast.success('Batal dipilih. Pos budgetnya tidak diubah.');
      } else {
        const title = vendorTypes(category).some(([type]) => type === vendor.category) ? vendor.category! : vendor.title;
        const post = all.find((i) => i.kind === 'BUDGET' && i.title.toLowerCase() === title.toLowerCase());
        const detail = { note: vendor.title, ...(vendor.amount ? { amount: vendor.amount } : {}) };
        if (post) await requestJson(`/api/planner/${post.planId}`, 'PATCH', detail);
        else await requestJson('/api/planner', 'POST', { invitationId, kind: 'BUDGET', items: [{ title, ...detail }] });
        const before = title === vendor.category ? all.filter((i) => i.kind === 'VENDOR' && i.doneAt && i.category === vendor.category) : [];
        await Promise.all(before.map((i) => mark(i, false)));
        await mark(vendor, true);
        toast.success(`${vendor.title} dipilih dan masuk ke budget`);
      }
    } catch (err) {
      showError(err);
    }
    await mutate();
  };

  const remove = async (item: PlanItem) => {
    if (!window.confirm(`Hapus "${item.title}"?`)) return;
    try {
      await requestJson(`/api/planner/${item.planId}`, 'DELETE');
      setEditingId(null);
      await mutate();
    } catch (err) {
      showError(err);
    }
  };

  // Centangnya langsung berubah; kalau gagal disimpan, dikembalikan
  const toggle = async (item: PlanItem) => {
    const mark = (doneAt: string | null) =>
      mutate((current) => current?.map((i) => (i.planId === item.planId ? { ...i, doneAt } : i)), { revalidate: false });
    mark(item.doneAt ? null : new Date().toISOString());
    try {
      await requestJson(`/api/planner/${item.planId}`, 'PATCH', { done: !item.doneAt });
    } catch (err) {
      mark(item.doneAt);
      showError(err);
    }
  };

  // Pos budget bisa sudah ada lebih dulu karena memilih vendor, jadi yang diisikan hanya yang belum ada
  const template = buildTemplate(kind, category, invitation.invitationEvent);
  const missing = kind === 'BUDGET' ? template.filter((t) => !rows.some((i) => i.title.toLowerCase() === t.title.toLowerCase())) : template;

  const fill = async () => {
    setFilling(true);
    if (await add(missing)) toast.success('Sudah kami isikan. Ketuk tulisannya untuk mengubah.');
    setFilling(false);
  };

  const copyRundown = async () => {
    try {
      await navigator.clipboard.writeText(rundownText(invitationTitle(invitation), rows));
      toast.success('Disalin. Tinggal tempel di grup panitia.');
    } catch {
      toast.error('Susunan acara gagal disalin');
    }
  };

  const listProps = {
    items: rows,
    editingId,
    freshIds,
    onEdit: (item: PlanItem) => { setEditingId(item.planId); },
    renderForm: (item: PlanItem) => (
      <PlanForm kind={kind} item={item} onSave={(input) => save(item, input)} onDelete={() => remove(item)} onClose={() => setEditingId(null)} />
    ),
  };

  return (
    <>
      <div role='group' aria-label='Bagian planner' className='mt-6 grid grid-cols-4 gap-0.5 px-1 sm:flex sm:gap-1 sm:px-4'>
        {TABS.map((t) => (
          <button
            key={t.kind} type='button' aria-pressed={kind === t.kind} onClick={() => { setKind(t.kind); setEditingId(null); setFreshIds([]); }}
            className={`pembatas min-h-12 text-sm sm:px-6 sm:text-base ${kind === t.kind ? 'font-semibold text-white' : 'text-gray-300 hover:text-white'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className='buku'>
        <div className='isi-kanan flex min-h-20 flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3'>
          {daysLeft === null ? (
            <Link href={`/invitation/${invitationId}/preview`} className='inline-flex min-h-11 items-center font-semibold text-pink-400 underline underline-offset-4'>Isi tanggal acaranya dulu</Link>
          ) : (
            <p className='judul text-4xl leading-tight'>{daysLeft > 0 ? `${daysLeft} hari lagi` : daysLeft === 0 ? 'Hari ini!' : 'Sudah terlaksana'}</p>
          )}
          {kind === 'TASK' && tasks.length > 0 && <p className='tabular-nums text-gray-300'>{doneCount} dari {tasks.length} beres</p>}
          {kind === 'RUNDOWN' && rows.length > 0 && (
            <button type='button' onClick={copyRundown} className='flex min-h-11 items-center gap-2 text-sm font-medium text-pink-400 underline underline-offset-4'>
              <Copy size={16} aria-hidden='true' /> Salin untuk grup panitia
            </button>
          )}
        </div>

        {kind !== 'VENDOR' && (
          <div className='tempel'>
            <WriteLine
              key={kind} kind={kind} label={tab.write} example={tab.example} value={drafts[kind] || ''} onChange={(value) => setDraft(kind, value)}
              onWrite={(inputs) => add(kind === 'RUNDOWN' ? inputs.map((i) => ({ dueDate: eventDate || null, ...i })) : inputs)}
            />
          </div>
        )}

        {kind === 'VENDOR' ? (
          <VendorList {...listProps} invitation={invitation} drafts={drafts} onDraft={setDraft} onAdd={add} onPick={pickVendor} />
        ) : rows.length === 0 ? (
          <>
            <p className='isi-kanan baris-tulis pb-3 pt-6 text-gray-200'>{tab.empty}</p>
            <ul className='text-gray-400'>
              {template.slice(0, 5).map((t) => (
                <li key={t.title} className='baris-tulis flex min-h-12 items-center'>
                  <span className='tepi-kiri text-sm tabular-nums'>{t.startTime ? clock(t.startTime) : ''}</span>
                  <span className='min-w-0 flex-1 break-words py-2'>{t.title}</span>
                  {t.dueDate && kind === 'TASK' && <span className='ml-3 flex-shrink-0 text-sm'>{dueText(t.dueDate)}</span>}
                </li>
              ))}
            </ul>
            <div className='isi-kanan flex flex-wrap items-center gap-x-4 gap-y-2 py-5'>
              <button type='button' disabled={filling} onClick={fill} className='inline-flex min-h-12 items-center gap-2 rounded-xl bg-pink-600 px-5 font-semibold hover:bg-pink-500 disabled:opacity-50'>
                {filling && <Loader2 size={18} className='animate-spin' aria-hidden='true' />} {tab.fill}
              </button>
              {template.length > 5 && <span className='text-sm text-gray-300'>Masih ada {template.length - 5} lagi</span>}
            </div>
          </>
        ) : kind === 'TASK' ? (
          <TaskList {...listProps} onToggle={toggle} />
        ) : kind === 'BUDGET' ? (
          <BudgetList {...listProps} limit={limit?.amount || 0} onLimit={saveLimit} portions={invited.length > 0 && (
            <p className='mt-3 text-gray-300'>
              Untuk katering: <strong className='text-white'>{portions} porsi</strong> dari tamu yang bilang datang{waiting > 0 ? `, ${waiting} undangan belum menjawab` : ''}.{' '}
              <Link href={`/dashboard/guests?inv=${invitationId}`} className='text-pink-400 underline underline-offset-4'>Lihat tamu</Link>
            </p>
          )}>
            {missing.length > 0 && (
              <button type='button' disabled={filling} onClick={fill} className='isi-kanan min-h-11 text-left text-sm font-medium text-pink-400 underline underline-offset-4 disabled:opacity-50'>
                Isikan {missing.length} pos lain yang biasa muncul
              </button>
            )}
          </BudgetList>
        ) : (
          <RundownList {...listProps} />
        )}

        {/* Sisa halaman yang masih kosong: ketuk untuk mulai menulis */}
        {kind !== 'VENDOR' && <div aria-hidden='true' className='sisa-kertas' onClick={(e) => e.currentTarget.parentElement?.querySelector<HTMLInputElement>('[data-tulis]')?.focus()} />}
      </div>
    </>
  );
}
