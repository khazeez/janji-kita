'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { ClipboardList, Copy, Loader2, Plus, Sparkles } from 'lucide-react';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import PlanForm from '@/components/planner/PlanForm';
import VendorList from '@/components/planner/VendorList';
import { BudgetList, RundownList, TaskList, dueText, rundownText } from '@/components/planner/PlanLists';
import { useCurrentUser, useGuests, usePlan, useUserInvitations } from '@/hooks/useData';
import { CATEGORY_INFO, toCategory } from '@/lib/eventCategory';
import { toWibInput } from '@/lib/eventTime';
import { invitationTitle } from '@/lib/invitation';
import { buildTemplate, datedEvents, daysBetween, today, vendorTypes } from '@/lib/planTemplates';
import { requestJson, showError } from '@/lib/requestJson';
import type { AllInvitationData } from '@/types/interface';
import type { PlanInput, PlanItem, PlanKind } from '@/types/plan';

type TabKind = Exclude<PlanKind, 'LIMIT'>;

const TABS: { kind: TabKind; label: string; add: string; empty: string; fill: string }[] = [
  { kind: 'TASK', label: 'Tugas', add: 'Tambah tugas', empty: 'Bingung mulai dari mana? Wajar. Kami sudah siapkan daftarnya, tinggal kamu sesuaikan.', fill: 'Isikan daftar tugasnya' },
  { kind: 'VENDOR', label: 'Vendor', add: '', empty: '', fill: '' },
  { kind: 'BUDGET', label: 'Budget', add: 'Tambah biaya', empty: 'Catat dari sekarang, biar nggak kaget belakangan. Pos-pos yang biasa muncul bisa kami isikan.', fill: 'Isikan pos biayanya' },
  { kind: 'RUNDOWN', label: 'Rundown', add: 'Tambah kegiatan', empty: 'Siapa tampil jam berapa? Kami bisa buatkan susunan awalnya dari jam acara di undanganmu.', fill: 'Buatkan susunan acaranya' },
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
    <div className='pb-8'>
      <div className='flex flex-col justify-between gap-3 sm:flex-row sm:items-center'>
        <h1 className='text-xl font-bold lg:text-2xl'>Planner</h1>
        <select aria-label='Pilih acara' value={invitation.invitationId} onChange={(e) => setPickedId(e.target.value)} className='min-h-11 rounded-xl border border-gray-700 bg-gray-800 px-4 text-sm'>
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
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filling, setFilling] = useState(false);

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
  const next = tasks.filter((i) => !i.doneAt && i.dueDate).sort((a, b) => a.dueDate!.localeCompare(b.dueDate!))[0];

  const invited = guests.filter((g) => !g.isWalkIn);
  const portions = invited.reduce((sum, g) => sum + (g.rsvpStatus === 'ATTENDING' ? g.rsvpPax || 0 : 0), 0);
  const waiting = invited.filter((g) => g.rsvpStatus === 'PENDING').length;

  const limit = all.find((i) => i.kind === 'LIMIT');

  const add = async (inputs: PlanInput[], as: PlanKind = kind) => {
    try {
      await requestJson('/api/planner', 'POST', { invitationId, kind: as, items: inputs });
      await mutate();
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
    if (await add(missing)) toast.success('Sudah kami isikan. Ketuk satu untuk mengubahnya.');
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
    onEdit: (item: PlanItem) => { setAdding(false); setEditingId(item.planId); },
    renderForm: (item: PlanItem) => (
      <PlanForm kind={kind} item={item} onSave={(input) => save(item, input)} onDelete={() => remove(item)} onClose={() => setEditingId(null)} />
    ),
  };

  return (
    <>
      <div className='mt-6 rounded-2xl bg-gray-800 p-5 sm:p-7'>
        <div className='flex flex-col gap-x-12 gap-y-5 sm:flex-row sm:items-center'>
          <div className='flex-shrink-0'>
            {daysLeft === null ? (
              <Link href={`/invitation/${invitationId}/preview`} className='inline-flex min-h-11 items-center font-semibold text-pink-400 underline underline-offset-4'>Isi tanggal acaranya dulu</Link>
            ) : daysLeft > 0 ? (
              <p className='flex items-baseline gap-2'><span className='font-brown-sugar text-6xl leading-none'>{daysLeft}</span> hari lagi</p>
            ) : (
              <p className='font-brown-sugar text-4xl leading-tight'>{daysLeft === 0 ? 'Hari ini!' : 'Sudah terlaksana'}</p>
            )}
          </div>
          <div className='min-w-0 flex-1'>
            <p className='break-words text-lg font-medium'>
              {next ? <>Berikutnya: {next.title}</> : tasks.length && doneCount === tasks.length ? 'Semua tugas sudah beres' : tasks.length ? 'Beri tanggal supaya tahu mana yang duluan' : 'Yuk, mulai dari daftar tugasnya'}
            </p>
            {next && <p className={`text-sm ${next.dueDate! < today() ? 'text-red-400' : 'text-gray-300'}`}>{dueText(next.dueDate!)}{next.note ? ` · ${next.note}` : ''}</p>}
            {tasks.length > 0 && (
              <div className='mt-3 flex items-center gap-3'>
                <div role='progressbar' aria-label='Tugas yang sudah beres' aria-valuemin={0} aria-valuemax={tasks.length} aria-valuenow={doneCount} className='h-2 flex-1 overflow-hidden rounded-full bg-gray-700'>
                  <div className='h-full origin-left rounded-full bg-pink-500 transition-transform duration-300' style={{ transform: `scaleX(${doneCount / tasks.length})` }} />
                </div>
                <p className='text-sm tabular-nums text-gray-300'>{doneCount} dari {tasks.length} beres</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className='mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <div role='group' aria-label='Bagian planner' className='grid grid-cols-4 rounded-xl bg-gray-800 p-1 sm:flex'>
          {TABS.map((t) => (
            <button
              key={t.kind} type='button' aria-pressed={kind === t.kind} onClick={() => { setKind(t.kind); setAdding(false); setEditingId(null); }}
              className={`min-h-11 rounded-lg px-2 text-sm font-medium transition-colors sm:px-5 ${kind === t.kind ? 'bg-gray-600 text-white' : 'text-gray-300 hover:text-white'}`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {kind !== 'VENDOR' && <div className='flex gap-2'>
          {kind === 'RUNDOWN' && rows.length > 0 && (
            <button type='button' onClick={copyRundown} className='flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-gray-700 px-4 text-sm font-medium hover:bg-gray-600'>
              <Copy size={16} aria-hidden='true' /> Salin
            </button>
          )}
          <button type='button' aria-expanded={adding} onClick={() => { setEditingId(null); setAdding(!adding); }} className={`flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold ${rows.length ? 'bg-pink-600 hover:bg-pink-500' : 'bg-gray-700 hover:bg-gray-600'}`}>
            <Plus size={16} aria-hidden='true' /> {tab.add}
          </button>
        </div>}
      </div>

      {adding && (
        <div className='mt-4'>
          <PlanForm key={kind} kind={kind} defaultDate={kind === 'RUNDOWN' ? eventDate : ''} onSave={(input) => add([input])} onClose={() => setAdding(false)} />
        </div>
      )}

      <div className='mt-7'>
        {kind === 'VENDOR' ? (
          <VendorList {...listProps} invitation={invitation} onAdd={add} onPick={pickVendor} />
        ) : rows.length === 0 ? (
          <div className='mx-auto max-w-md py-10 text-center'>
            <p className='text-lg leading-relaxed text-gray-200'>{tab.empty}</p>
            <button type='button' disabled={filling} onClick={fill} className='mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-pink-600 px-6 font-semibold hover:bg-pink-500 disabled:opacity-50'>
              {filling ? <Loader2 size={18} className='animate-spin' aria-hidden='true' /> : <Sparkles size={18} aria-hidden='true' />} {tab.fill}
            </button>
            <p className='mt-3 text-sm text-gray-400'>Disesuaikan untuk acara {CATEGORY_INFO[category].label.toLowerCase().replace(/^acara /, '')}</p>
          </div>
        ) : kind === 'TASK' ? (
          <TaskList {...listProps} onToggle={toggle} />
        ) : kind === 'BUDGET' ? (
          <BudgetList {...listProps} limit={limit?.amount || 0} onLimit={saveLimit} portions={invited.length > 0 && (
            <p className='mt-5 text-gray-300'>
              Untuk katering: <strong className='text-white'>{portions} porsi</strong> dari tamu yang bilang datang{waiting > 0 ? `, ${waiting} undangan belum menjawab` : ''}.{' '}
              <Link href={`/dashboard/guests?inv=${invitationId}`} className='text-pink-400 underline underline-offset-4'>Lihat tamu</Link>
            </p>
          )}>
            {missing.length > 0 && (
              <button type='button' disabled={filling} onClick={fill} className='mt-4 min-h-11 text-left text-sm font-medium text-pink-400 underline underline-offset-4 disabled:opacity-50'>
                Isikan {missing.length} pos lain yang biasa muncul
              </button>
            )}
          </BudgetList>
        ) : (
          <RundownList {...listProps} />
        )}
      </div>
    </>
  );
}
