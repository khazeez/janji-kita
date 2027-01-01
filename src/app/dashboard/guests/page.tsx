'use client';

import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { CalendarCheck, Copy, Download, ExternalLink, Loader2, MessageCircle, Monitor, Pencil, Plus, QrCode, RefreshCw, Search, Send, Trash2, TriangleAlert, Upload, Users, X } from 'lucide-react';
import { useCurrentUser, useGuests, useUserInvitations } from '@/hooks/useData';
import GuestForm, { EventPicker, type GuestFields } from '@/components/guest/GuestForm';
import SendQueue from '@/components/guest/SendQueue';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { field, primaryButton, quietButton, rows, secondaryButton, tab, tabs } from '@/components/layout/dashboard-ui/styles';
import { eventName, invitationTitle } from '@/lib/invitation';
import { activeTier, PACKAGES } from '@/lib/packages';
import { MESSAGE_TEMPLATES, toWhatsAppNumber } from '@/lib/messageTemplates';
import { muatExcel } from '@/lib/khususBrowser';
import { requestJson as api, showError } from '@/lib/requestJson';
import type { Guest, RsvpStatus } from '@/types/guest';

const RSVP: Record<RsvpStatus, { label: string; style: string }> = {
  PENDING: { label: 'Belum jawab', style: 'text-gray-400' },
  ATTENDING: { label: 'Hadir', style: 'text-green-400' },
  MAYBE: { label: 'Ragu-ragu', style: 'text-yellow-400' },
  NOT_ATTENDING: { label: 'Tidak hadir', style: 'text-red-400' },
};
const FILTERS = [
  { key: 'ALL', label: 'Semua' },
  { key: 'UNSENT', label: 'Belum dikirim' },
  { key: 'PENDING', label: 'Belum jawab' },
  { key: 'ATTENDING', label: 'Hadir' },
  { key: 'ARRIVED', label: 'Sudah datang' },
] as const;
type Filter = (typeof FILTERS)[number]['key'];

function matchesFilter(g: Guest, filter: Filter) {
  if (filter === 'ALL') return true;
  if (filter === 'ARRIVED') return !!g.checkedInAt;
  if (g.isWalkIn) return false;
  return filter === 'UNSENT' ? !g.sentAt : g.rsvpStatus === filter;
}

const inputClass = `${field} w-full`;
type Panel = 'add' | 'send' | 'checkin' | 'events';

export default function GuestsPage() {
  return (
    <Suspense>
      <Guests />
    </Suspense>
  );
}

function Guests() {
  const { data: user, isLoading: loadingUser } = useCurrentUser();
  const { data: invitations, error: invitationsError, isLoading: loadingInvitations, isValidating, mutate: reloadInvitations } = useUserInvitations(user?.id);
  const params = useSearchParams();
  const fromUrl = params.get('inv') || '';
  const [pickedId, setPickedId] = useState(fromUrl);
  const list = invitations || [];
  const invitation = list.find((i) => i.invitationId === pickedId) || list[0];
  const invitationId = invitation?.invitationId;

  const { data: guests = [], error, isLoading, mutate } = useGuests(invitationId, 30000);

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('ALL');
  const [templateId, setTemplateId] = useState(MESSAGE_TEMPLATES[0].id);
  const [busy, setBusy] = useState(false);
  const [checkinUrl, setCheckinUrl] = useState<{ invitationId: string; url: string; greetingUrl: string } | null>(null);
  const [panel, setPanel] = useState<Panel | 'none' | null>(params.has('kirim') ? 'send' : null);
  const [editingId, setEditingId] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [group, setGroup] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLElement>(null);

  const invited = guests.filter((g) => !g.isWalkIn);
  const sumPax = (rows: Guest[], key: 'rsvpPax' | 'checkedInPax') =>
    rows.reduce((sum, g) => sum + (g[key] || 0), 0);
  const attending = invited.filter((g) => g.rsvpStatus === 'ATTENDING');
  const maybe = invited.filter((g) => g.rsvpStatus === 'MAYBE');
  const pending = invited.filter((g) => g.rsvpStatus === 'PENDING');
  const arrived = guests.filter((g) => g.checkedInAt);

  // Belum ada tamu: formulir langsung terbuka
  const openPanel = panel ?? (!isLoading && !error && guests.length === 0 ? 'add' : 'none');
  const togglePanel = (name: Panel) => setPanel(openPanel === name ? 'none' : name);

  // Di HP panelnya terbuka di bawah layar; tanpa digulirkan, tombolnya terasa tidak berfungsi
  useEffect(() => {
    if (!panel || panel === 'none' || !panelRef.current) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    panelRef.current.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
    panelRef.current.querySelector<HTMLInputElement>('[data-nama-tamu]')?.focus({ preventScroll: true });
  }, [panel, invitationId]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guests.filter(
      (g) =>
        matchesFilter(g, filter) &&
        (!q || `${g.guestName} ${g.guestGroup || ''} ${g.phone || ''}`.toLowerCase().includes(q))
    );
  }, [guests, query, filter]);

  if (loadingUser || loadingInvitations) {
    return (
      <div className='min-h-[300px] flex items-center justify-center'>
        <Loader2 className='w-8 h-8 text-pink-500 animate-spin' />
      </div>
    );
  }

  if (invitationsError || !invitations) {
    return <LoadError message='Daftar undangan gagal dimuat.' busy={isValidating} onRetry={() => reloadInvitations()} />;
  }

  if (!invitation) {
    return (
      <div className='p-12 text-center space-y-4'>
        <Users className='w-12 h-12 text-gray-600 mx-auto' />
        <p className='text-gray-400'>Buat undangan dulu untuk mengelola tamu.</p>
        <Link href='/create' className='inline-block px-6 py-2.5 rounded-xl bg-pink-600 hover:bg-pink-500 font-semibold'>
          Buat undangan
        </Link>
      </div>
    );
  }

  const published = invitation.invitationStatus === 'published';
  const tier = activeTier(invitation);
  const paid = tier && PACKAGES[tier]; // null = masih draf, semua boleh dicoba
  const hasCheckin = !paid || paid.hasCheckin;
  const events = invitation.invitationEvent || [];
  const hasEvents = events.length > 1;
  // Acara yang sudah dihapus tidak dihitung; tanpa pilihan yang tersisa berarti semua
  const eventsOf = (g: Guest) => {
    const ids = events.filter((e) => g.eventIds?.includes(e.eventId)).map((e) => e.eventId);
    return ids.length === events.length ? [] : ids;
  };
  const eventLabel = (ids: string[]) => (ids.length ? events.filter((e) => ids.includes(e.eventId)).map(eventName).join(', ') : 'Semua acara');
  const groups = [...new Set(invited.map((g) => g.guestGroup).filter((g): g is string => !!g))].sort();
  const inGroup = invited.filter((g) => !group || g.guestGroup === group);
  const guestLink = (g: Guest) =>
    `${window.location.origin}/${invitation.invitationUrl}?to=${encodeURIComponent(g.guestName)}&g=${g.guestCode}`;

  const unsent = invited.filter((g) => !g.sentAt);
  const addGuests = async (rows: { name: string; phone?: string; group?: string; maxPax?: string | number; eventIds?: string[] }[]) => {
    setBusy(true);
    try {
      const { count } = await api<{ count: number }>('/api/guests', 'POST', { invitationId, guests: rows });
      toast.success(`${count} tamu ditambahkan`);
      await mutate();
      return true;
    } catch (err) {
      showError(err);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const saveGuest = async (g: Guest, guest: GuestFields) => {
    setBusy(true);
    try {
      await api(`/api/guests/${g.guestId}`, 'PATCH', { guest });
      await mutate();
      setEditingId('');
      toast.success('Perubahan disimpan');
      return true;
    } catch (err) {
      showError(err);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const setGuestEvents = async (target: Guest[], eventIds: string[]) => {
    setBusy(true);
    try {
      await api('/api/guests', 'PATCH', { invitationId, guestIds: target.map((g) => g.guestId), eventIds });
      await mutate();
      toast.success(`${target.length === 1 ? target[0].guestName : `${target.length} tamu`} sekarang melihat: ${eventLabel(eventIds)}`);
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const importExcel = async (file: File) => {
    setBusy(true);
    try {
      const XLSX = await muatExcel();
      const book = XLSX.read(await file.arrayBuffer());
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(book.Sheets[book.SheetNames[0]]);
      const parsed = rows.map((row) => {
        const cell = Object.fromEntries(Object.entries(row).map(([k, v]) => [k.trim().toLowerCase(), String(v)]));
        return {
          name: cell.nama || cell.name || '',
          phone: cell.telepon || cell.phone || cell.hp || '',
          group: cell.grup || cell.group || '',
          maxPax: cell.jumlah || cell.pax || 2,
          eventIds: (cell.acara || '').split(',').flatMap((name) => events.filter((e) => eventName(e).toLowerCase() === name.trim().toLowerCase()).map((e) => e.eventId)),
        };
      }).filter((g) => g.name);
      if (parsed.length === 0) {
        toast.error('Tidak ada tamu terbaca. Pastikan ada kolom "Nama".');
        return;
      }
      await addGuests(parsed);
    } catch (err) {
      console.error('Excel import error:', err);
      toast.error('File Excel tidak bisa dibaca');
    } finally {
      setBusy(false);
    }
  };

  const writeExcel = async (rows: Record<string, unknown>[], sheet: string, filename: string) => {
    const XLSX = await muatExcel();
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), sheet);
    XLSX.writeFile(book, filename);
  };

  const downloadTemplate = () =>
    writeExcel([
      { Nama: 'Bpk. Ahmad Setiawan', Telepon: '081234567890', Grup: 'Keluarga', Jumlah: 2, ...(hasEvents && { Acara: events.map(eventName).join(', ') }) },
      { Nama: 'Ibu Siti Rahmawati', Telepon: '081234567891', Grup: 'Kantor', Jumlah: 1, ...(hasEvents && { Acara: eventName(events[events.length - 1]) }) },
    ], 'Daftar Tamu', 'Template_Daftar_Tamu.xlsx');

  const exportGuests = () =>
    writeExcel(guests.map((g) => ({
      Nama: g.guestName,
      Telepon: g.phone || '',
      Grup: g.guestGroup || '',
      Jatah: g.maxPax,
      ...(hasEvents && { Acara: eventLabel(eventsOf(g)) }),
      RSVP: g.isWalkIn ? 'Tamu tambahan' : RSVP[g.rsvpStatus].label,
      'Jumlah RSVP': g.rsvpPax ?? '',
      'Jam datang': g.checkedInAt ? new Date(g.checkedInAt).toLocaleString('id-ID') : '',
      'Jumlah datang': g.checkedInPax ?? '',
    })), 'Rekap Tamu', `rekap-tamu-${invitation.invitationUrl}.xlsx`);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Link disalin');
    } catch {
      toast.error('Link gagal disalin');
    }
  };

  const messageFor = (g: Guest) =>
    (MESSAGE_TEMPLATES.find((t) => t.id === templateId) || MESSAGE_TEMPLATES[0]).template(g.guestName, invitationTitle(invitation), guestLink(g));

  // Tanpa nomor, WhatsApp meminta pengguna memilih kontaknya sendiri
  const sendWhatsApp = async (g: Guest) => {
    window.open(`https://wa.me/${toWhatsAppNumber(g.phone || '')}?text=${encodeURIComponent(messageFor(g))}`, '_blank', 'noopener');
    // Langsung ditandai supaya tamu berikutnya sudah siap saat kembali dari WhatsApp
    mutate(guests.map((x) => (x.guestId === g.guestId ? { ...x, sentAt: new Date().toISOString() } : x)), { revalidate: false });
    try {
      await api(`/api/guests/${g.guestId}`, 'PATCH');
    } catch (err) {
      showError(err);
    } finally {
      mutate();
    }
  };

  const remove = async (g: Guest) => {
    if (!window.confirm(`Hapus ${g.guestName}? Link dan QR-nya tidak akan berlaku lagi.`)) return;
    try {
      await api(`/api/guests/${g.guestId}`, 'DELETE');
      setEditingId('');
      await mutate();
    } catch (err) {
      showError(err);
    }
  };

  const prepareCheckin = async (rotate: boolean) => {
    if (rotate && !window.confirm('Ganti link check-in? Link check-in dan layar sapa yang lama langsung tidak bisa dipakai.')) return;
    setBusy(true);
    try {
      const { token, greetingKey } = await api<{ token: string; greetingKey: string }>('/api/checkin-link', 'POST', { invitationId, rotate });
      setCheckinUrl({ invitationId: invitationId!, url: `${window.location.origin}/checkin/${token}`, greetingUrl: `${window.location.origin}/sapa/${greetingKey}` });
      if (rotate) toast.success('Link check-in diganti');
    } catch (err) {
      showError(err);
    } finally {
      setBusy(false);
    }
  };

  const stats: { label: string; value: number; note: string; limit?: number | null }[] = [
    { label: 'Diundang', value: invited.length, note: 'undangan', limit: paid?.maxGuests },
    { label: 'Perkiraan porsi', value: sumPax(attending, 'rsvpPax'), note: maybe.length ? `+${sumPax(maybe, 'rsvpPax')} ragu-ragu` : 'orang akan hadir' },
    { label: 'Belum jawab', value: pending.length, note: 'undangan' },
    { label: 'Sudah datang', value: sumPax(arrived, 'checkedInPax'), note: 'orang' },
  ];
  const panelHead = (title: string) => (
    <div className='flex items-start justify-between gap-3'>
      <h2 className='judul text-3xl leading-tight'>{title}</h2>
      <button onClick={() => setPanel('none')} aria-label={`Tutup ${title}`} className='-mr-2 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg hover:bg-gray-700'><X size={20} /></button>
    </div>
  );
  const activeCheckin = checkinUrl?.invitationId === invitationId ? checkinUrl : null;

  return (
    <div className='mx-auto max-w-4xl space-y-8 pb-8'>
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
        <div>
          <h1 className='text-xl lg:text-2xl font-bold'>Tamu</h1>
          <p className='mt-1 text-sm text-gray-400'>Catat tamunya, kirim undangannya, pantau siapa yang datang.</p>
        </div>
        <select aria-label='Pilih undangan' value={invitationId} onChange={(e) => setPickedId(e.target.value)}
          className={`${field} font-semibold sm:max-w-72`}>
          {list.map((i) => (
            <option key={i.invitationId} value={i.invitationId}>
              {invitationTitle(i)}
            </option>
          ))}
        </select>
      </div>

      {!published && (
        <div role='note' className='coret flex items-start gap-3 border-yellow-500! bg-[#ffd21f]/30 px-4 py-3.5 sm:px-5'>
          <TriangleAlert size={22} aria-hidden='true' className='mt-0.5 flex-shrink-0 text-yellow-400' />
          <div>
            <p className='font-semibold text-yellow-300'>Undangan belum aktif</p>
            <p className='mt-0.5 text-sm leading-relaxed'>Tamu bisa dicatat dari sekarang, tapi link baru bisa dikirim setelah aktivasi.</p>
          </div>
        </div>
      )}

      <dl className='grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4'>
        {stats.map((s) => (
          <div key={s.label} className='coret flex flex-col bg-(--lembar) px-4 py-2.5 max-sm:grid max-sm:grid-cols-[auto_1fr] max-sm:items-center max-sm:gap-x-3 sm:px-5 sm:py-4'>
            <dt className='text-sm font-medium leading-snug max-sm:self-end sm:mt-1.5'>{s.label}</dt>
            <dd className='judul order-first text-4xl leading-none max-sm:row-span-2 tabular-nums sm:text-5xl'>{s.value}{s.limit && <span className='text-lg text-gray-400 sm:text-2xl'>/{s.limit}</span>}</dd>
            <dd className='text-xs text-gray-400 max-sm:self-start'>{s.note}</dd>
          </div>
        ))}
      </dl>

      <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
        <div className='flex gap-2 max-sm:w-full'>
          <button onClick={() => togglePanel('add')} aria-expanded={openPanel === 'add'} className={`${published && unsent.length ? secondaryButton : primaryButton} max-sm:flex-1`}>
            <Plus size={16} aria-hidden='true' /> Tambah tamu
          </button>
          {published && invited.length > 0 && (
            <button onClick={() => togglePanel('send')} aria-expanded={openPanel === 'send'} className={`${unsent.length ? primaryButton : secondaryButton} max-sm:flex-1`}>
              <Send size={16} aria-hidden='true' /> Kirim{unsent.length ? ` (${unsent.length})` : ''}
            </button>
          )}
        </div>
        <div className='grid flex-1 grid-cols-2 justify-items-start sm:flex sm:gap-4'>
          {hasEvents && invited.length > 0 && (
            <button onClick={() => togglePanel('events')} aria-expanded={openPanel === 'events'} className={quietButton}><CalendarCheck size={16} aria-hidden='true' /> Acara tamu</button>
          )}
          <button onClick={() => togglePanel('checkin')} aria-expanded={openPanel === 'checkin'} className={quietButton}><QrCode size={16} aria-hidden='true' /> Check-in QR</button>
          <Link href={`/dashboard/attendance?inv=${invitationId}`} className={quietButton}><MessageCircle size={16} aria-hidden='true' /> Ucapan</Link>
          {hasCheckin && <button onClick={exportGuests} disabled={guests.length === 0} className={quietButton}><Download size={16} aria-hidden='true' /> Rekap</button>}
        </div>
      </div>

      {openPanel === 'send' && published && (
        <section ref={panelRef} className='scroll-mt-4 space-y-4'>
          {panelHead('Kirim undangan')}
          <SendQueue key={invitationId} guests={invited} templateId={templateId} onTemplate={setTemplateId} message={messageFor} onSend={sendWhatsApp} />
        </section>
      )}

      {openPanel === 'checkin' && (
        <section ref={panelRef} className='scroll-mt-4 space-y-3'>
          {panelHead('Check-in hari H')}
          <p className='text-sm text-gray-400'>
            Kirim link ini ke penerima tamu. Mereka bisa scan QR tanpa login. Siapa pun yang memegang link bisa melihat nama tamu.
          </p>
          {!hasCheckin ? (
            <p className='rounded-xl bg-yellow-500/10 p-4 text-sm text-yellow-300'>
              Check-in QR, layar sapa, dan rekap Excel ada di kelas Seru dan Spesial.{' '}
              <Link href='/dashboard' className='font-semibold underline underline-offset-4'>Naik kelas</Link>, cukup bayar selisihnya.
            </p>
          ) : activeCheckin ? (
            <>
            <div className='flex flex-wrap gap-2'>
              <input readOnly value={activeCheckin.url} aria-label='Link check-in' className={`${inputClass} sm:flex-1 sm:w-auto`} />
              <button onClick={() => copy(activeCheckin.url)} className={primaryButton}><Copy size={16} /> Salin</button>
              <a href={activeCheckin.url} target='_blank' rel='noreferrer' className={secondaryButton}><ExternalLink size={16} /> Buka</a>
              <button disabled={busy} onClick={() => prepareCheckin(true)} className={secondaryButton}><RefreshCw size={16} /> Ganti link</button>
            </div>
            <div className='space-y-3 pt-4'>
              <h3 className='judul flex items-center gap-2 text-2xl leading-tight'><Monitor size={20} className='text-pink-500' aria-hidden='true' /> Layar sapa</h3>
              <p className='text-sm text-gray-400'>
                Buka di TV atau laptop dekat pintu masuk. Nama tamu muncul begitu check-in. Link ini hanya menampilkan nama yang baru datang, tidak bisa dipakai untuk check-in.
              </p>
              <div className='flex flex-wrap gap-2'>
                <input readOnly value={activeCheckin.greetingUrl} aria-label='Link layar sapa' className={`${inputClass} sm:flex-1 sm:w-auto`} />
                <button onClick={() => copy(activeCheckin.greetingUrl)} className={primaryButton}><Copy size={16} /> Salin</button>
                <a href={activeCheckin.greetingUrl} target='_blank' rel='noreferrer' className={secondaryButton}><ExternalLink size={16} /> Buka</a>
              </div>
            </div>
            </>
          ) : (
            <button disabled={busy} onClick={() => prepareCheckin(false)} className={primaryButton}>
              Tampilkan link check-in dan layar sapa
            </button>
          )}
        </section>
      )}

      {openPanel === 'events' && hasEvents && (
        <section ref={panelRef} className='scroll-mt-4 space-y-4'>
          {panelHead('Siapa diundang ke acara mana')}
          <p className='text-sm text-gray-400'>Tamu hanya melihat acaranya sendiri saat membuka link pribadinya, dan hitung mundurnya mengikuti acara itu. Link umum tanpa nama tetap menampilkan semua acara.</p>
          <label className='block max-w-sm space-y-1.5 text-sm text-gray-300'>
            <span>Untuk siapa</span>
            <select value={group} onChange={(e) => setGroup(e.target.value)} className={inputClass}>
              <option value=''>Semua tamu ({invited.length})</option>
              {groups.map((name) => <option key={name} value={name}>Grup {name} ({invited.filter((g) => g.guestGroup === name).length})</option>)}
            </select>
          </label>
          <EventPicker events={events} value={picked} onChange={setPicked} />
          <button disabled={busy || !inGroup.length} onClick={() => setGuestEvents(inGroup, picked)} className={`${primaryButton} max-sm:w-full`}>
            {busy && <Loader2 size={16} className='animate-spin' />} Terapkan ke {inGroup.length} tamu
          </button>
        </section>
      )}

      {openPanel === 'add' && (
        <section ref={panelRef} className='scroll-mt-4 space-y-4'>
          {panelHead('Tambah tamu')}
          <GuestForm key={invitationId} events={events} busy={busy} onSave={(guest) => addGuests([guest])} />
          <div className='flex flex-wrap items-center gap-2 text-sm text-gray-300'>
            <span className='w-full sm:w-auto sm:mr-1'>Tamunya banyak?</span>
            <button disabled={busy} onClick={() => fileRef.current?.click()} className={secondaryButton}><Upload size={16} /> Impor Excel</button>
            <button onClick={downloadTemplate} className='flex items-center gap-2 min-h-11 px-3 rounded-xl hover:bg-gray-700'><Download size={16} /> Unduh contoh file</button>
            <input ref={fileRef} type='file' accept='.xlsx,.xls,.csv' className='hidden' aria-label='File Excel daftar tamu'
              onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) importExcel(file); }} />
          </div>
        </section>
      )}

      <section aria-labelledby='daftar-tamu'>
        <h2 id='daftar-tamu' className='judul mb-3 text-3xl leading-tight'>Daftar tamu</h2>
        <div className='mb-1 space-y-2'>
          <div className='relative'>
            <Search size={16} aria-hidden='true' className='absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400' />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder='Cari nama, grup, atau nomor' aria-label='Cari tamu' className={`${inputClass} pl-9!`} />
          </div>
          <div role='group' aria-label='Saring tamu' className={tabs}>
            {FILTERS.map((f) => (
              <button key={f.key} onClick={() => setFilter(f.key)} aria-pressed={filter === f.key}
                className={tab(filter === f.key)}>
                {f.label} ({guests.filter((g) => matchesFilter(g, f.key)).length})
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <div role='alert' className='p-10 text-center space-y-3'>
            <p className='text-gray-400'>{error.message}</p>
            <button onClick={() => mutate()} className={`${primaryButton} mx-auto`}>Coba lagi</button>
          </div>
        ) : isLoading ? (
          <Loader2 className='w-7 h-7 my-12 mx-auto text-pink-500 animate-spin' />
        ) : visible.length === 0 ? (
          <p className='p-10 text-center text-gray-400 text-sm'>
            {guests.length === 0 ? 'Belum ada tamu. Tambahkan satu per satu atau impor dari Excel.' : 'Tidak ada tamu yang cocok.'}
          </p>
        ) : (
          <>
          {/* Lebar kolomnya sama dengan baris di bawahnya */}
          <div aria-hidden='true' className='hidden items-center gap-6 border-b-2 border-(--tinta) pb-2 pt-4 text-sm font-semibold sm:flex'>
            <div className='flex min-w-0 flex-1 gap-6'>
              <span className='flex-1'>Nama</span>
              {hasEvents ? <span className='w-36'>Acara</span> : <span className='hidden w-32 lg:block'>Grup</span>}
              <span className='w-24'>Jatah</span>
              <span className='w-32'>Jawaban</span>
            </div>
            <span className='w-49 text-right'>Aksi</span>
          </div>
          <ul className={rows}>
            {visible.map((g) => (
              <li key={g.guestId} className='py-3'>
                <div className='flex items-center gap-2 sm:gap-6'>
                <div className='min-w-0 flex-1 sm:flex sm:items-center sm:gap-6'>
                  <div className='min-w-0 sm:flex-1'>
                    <p className='truncate font-semibold'>{g.guestName}</p>
                    <p className='hidden truncate text-xs text-gray-400 sm:block'>{[hasEvents && g.guestGroup, g.phone, g.sentAt && 'Sudah dikirimi'].filter(Boolean).join(' · ') || 'Tanpa nomor'}</p>
                  </div>
                  {hasEvents ? (
                    <div className='hidden sm:block'>
                    <select
                      aria-label={`Acara untuk ${g.guestName}`} disabled={busy || g.isWalkIn} value={eventsOf(g).join()}
                      onChange={(e) => setGuestEvents([g], e.target.value ? e.target.value.split(',') : [])}
                      className='-ml-1 min-h-11 max-w-full cursor-pointer truncate rounded-lg bg-transparent px-0 text-sm text-gray-300 hover:text-white sm:w-36'
                    >
                      <option value=''>Semua acara</option>
                      {events.map((e) => <option key={e.eventId} value={e.eventId}>{eventName(e)}</option>)}
                      {eventsOf(g).length > 1 && <option value={eventsOf(g).join()}>{eventLabel(eventsOf(g))}</option>}
                    </select>
                    </div>
                  ) : <p className='hidden w-32 truncate text-sm text-gray-300 lg:block'>{g.guestGroup || '–'}</p>}
                  <p className='hidden w-24 text-sm text-gray-300 sm:block'>{g.maxPax} orang</p>
                  <p className='truncate text-sm sm:w-32'>
                    <span className={`font-medium ${g.checkedInAt ? 'text-pink-400' : g.isWalkIn ? 'text-blue-400' : RSVP[g.rsvpStatus].style}`}>
                      {g.checkedInAt ? `Datang (${g.checkedInPax})` : g.isWalkIn ? 'Tamu tambahan' : `${RSVP[g.rsvpStatus].label}${g.rsvpPax ? ` (${g.rsvpPax})` : ''}`}
                    </span>
                    <span className='text-gray-400 sm:hidden'>{g.guestGroup ? ` · ${g.guestGroup}` : ''} · maks. {g.maxPax}{g.sentAt ? ' · dikirimi' : ''}</span>
                  </p>
                  {eventsOf(g).length > 0 && <p className='truncate text-xs text-gray-400 sm:hidden'>{eventLabel(eventsOf(g))}</p>}
                </div>
                <div className='-mr-3 flex flex-shrink-0 justify-end sm:w-52'>
                  {published && !g.isWalkIn && (
                    <>
                        <button onClick={() => sendWhatsApp(g)} aria-label={`Kirim WhatsApp ke ${g.guestName}`} title='Kirim WhatsApp' className='flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2 text-sm font-medium text-green-400 hover:bg-gray-700'><Send size={16} /> <span className='hidden whitespace-nowrap sm:inline'>{g.sentAt ? 'Kirim lagi' : 'Kirim'}</span></button>
                      <button onClick={() => copy(guestLink(g))} aria-label={`Salin link ${g.guestName}`} title='Salin link' className='flex h-11 w-11 items-center justify-center rounded-lg text-gray-300 hover:bg-gray-700'><Copy size={16} /></button>
                    </>
                  )}
                  <button onClick={() => setEditingId(editingId === g.guestId ? '' : g.guestId)} aria-expanded={editingId === g.guestId} aria-label={`Ubah ${g.guestName}`} title='Ubah' className='flex h-11 w-11 items-center justify-center rounded-lg text-gray-300 hover:bg-gray-700'>{editingId === g.guestId ? <X size={16} /> : <Pencil size={16} />}</button>
                </div>
                </div>
                {editingId === g.guestId && (
                  <div className='pb-3 pt-4'>
                    <GuestForm events={g.isWalkIn ? [] : events} busy={busy} onSave={(fields) => saveGuest(g, fields)}
                      initial={{ name: g.guestName, phone: g.phone || '', group: g.guestGroup || '', maxPax: String(g.maxPax), eventIds: eventsOf(g) }}>
                      <button type='button' disabled={busy} onClick={() => remove(g)} className={`${quietButton} text-red-400`}><Trash2 size={16} aria-hidden='true' /> Hapus tamu</button>
                    </GuestForm>
                  </div>
                )}
              </li>
            ))}
          </ul>
          </>
        )}
      </section>
    </div>
  );
}
