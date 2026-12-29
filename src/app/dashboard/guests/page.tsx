'use client';

import { Suspense, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';
import { Copy, Download, ExternalLink, Loader2, Monitor, Plus, QrCode, RefreshCw, Search, Send, Trash2, Upload, Users, X } from 'lucide-react';
import { useCurrentUser, useGuests, useUserInvitations } from '@/hooks/useData';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { invitationTitle } from '@/lib/invitation';
import { activeTier, PACKAGES } from '@/lib/packages';
import { MESSAGE_TEMPLATES, toWhatsAppNumber } from '@/lib/messageTemplates';
import { requestJson as api, showError } from '@/lib/requestJson';
import type { Guest, RsvpStatus } from '@/types/guest';

const RSVP: Record<RsvpStatus, { label: string; style: string }> = {
  PENDING: { label: 'Belum jawab', style: 'bg-gray-500/10 text-gray-400' },
  ATTENDING: { label: 'Hadir', style: 'bg-green-500/10 text-green-400' },
  MAYBE: { label: 'Ragu-ragu', style: 'bg-yellow-500/10 text-yellow-400' },
  NOT_ATTENDING: { label: 'Tidak hadir', style: 'bg-red-500/10 text-red-400' },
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

const inputClass =
  'w-full min-h-11 px-4 rounded-xl bg-gray-900/50 border border-gray-700 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-pink-500/50';

const primaryButton =
  'flex items-center justify-center gap-2 whitespace-nowrap min-h-11 px-3 sm:px-4 rounded-xl bg-pink-600 hover:bg-pink-500 text-sm font-semibold transition-colors disabled:opacity-50';
const secondaryButton =
  'flex items-center justify-center gap-2 whitespace-nowrap min-h-11 px-3 sm:px-4 rounded-xl bg-gray-700 hover:bg-gray-600 text-sm font-medium transition-colors disabled:opacity-50';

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
  const fromUrl = useSearchParams().get('inv') || '';
  const [pickedId, setPickedId] = useState(fromUrl);
  const list = invitations || [];
  const invitation = list.find((i) => i.invitationId === pickedId) || list[0];
  const invitationId = invitation?.invitationId;

  const { data: guests = [], error, isLoading, mutate } = useGuests(invitationId, 30000);

  const [form, setForm] = useState({ name: '', phone: '', group: '', maxPax: '2' });
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('ALL');
  const [templateId, setTemplateId] = useState(MESSAGE_TEMPLATES[0].id);
  const [busy, setBusy] = useState(false);
  const [checkinUrl, setCheckinUrl] = useState<{ invitationId: string; url: string; greetingUrl: string } | null>(null);
  const [panel, setPanel] = useState<'add' | 'checkin' | 'none' | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  const invited = guests.filter((g) => !g.isWalkIn);
  const sumPax = (rows: Guest[], key: 'rsvpPax' | 'checkedInPax') =>
    rows.reduce((sum, g) => sum + (g[key] || 0), 0);
  const attending = invited.filter((g) => g.rsvpStatus === 'ATTENDING');
  const maybe = invited.filter((g) => g.rsvpStatus === 'MAYBE');
  const pending = invited.filter((g) => g.rsvpStatus === 'PENDING');
  const arrived = guests.filter((g) => g.checkedInAt);

  // Belum ada tamu: formulir langsung terbuka
  const openPanel = panel ?? (!isLoading && !error && guests.length === 0 ? 'add' : 'none');
  const togglePanel = (name: 'add' | 'checkin') => setPanel(openPanel === name ? 'none' : name);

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
  const guestLink = (g: Guest) =>
    `${window.location.origin}/${invitation.invitationUrl}?to=${encodeURIComponent(g.guestName)}&g=${g.guestCode}`;

  const addGuests = async (rows: { name: string; phone?: string; group?: string; maxPax?: string | number }[]) => {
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

  const importExcel = async (file: File) => {
    setBusy(true);
    try {
      const XLSX = await import('xlsx');
      const book = XLSX.read(await file.arrayBuffer());
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(book.Sheets[book.SheetNames[0]]);
      const parsed = rows.map((row) => {
        const cell = Object.fromEntries(Object.entries(row).map(([k, v]) => [k.trim().toLowerCase(), String(v)]));
        return {
          name: cell.nama || cell.name || '',
          phone: cell.telepon || cell.phone || cell.hp || '',
          group: cell.grup || cell.group || '',
          maxPax: cell.jumlah || cell.pax || 2,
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
    const XLSX = await import('xlsx');
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, XLSX.utils.json_to_sheet(rows), sheet);
    XLSX.writeFile(book, filename);
  };

  const downloadTemplate = () =>
    writeExcel([
      { Nama: 'Bpk. Ahmad Setiawan', Telepon: '081234567890', Grup: 'Keluarga', Jumlah: 2 },
      { Nama: 'Ibu Siti Rahmawati', Telepon: '081234567891', Grup: 'Kantor', Jumlah: 1 },
    ], 'Daftar Tamu', 'Template_Daftar_Tamu.xlsx');

  const exportGuests = () =>
    writeExcel(guests.map((g) => ({
      Nama: g.guestName,
      Telepon: g.phone || '',
      Grup: g.guestGroup || '',
      Jatah: g.maxPax,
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

  const sendWhatsApp = async (g: Guest) => {
    const template = MESSAGE_TEMPLATES.find((t) => t.id === templateId) || MESSAGE_TEMPLATES[0];
    const text = template.template(g.guestName, invitationTitle(invitation), guestLink(g));
    window.open(`https://wa.me/${toWhatsAppNumber(g.phone || '')}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    try {
      await api(`/api/guests/${g.guestId}`, 'PATCH');
      mutate();
    } catch (err) {
      showError(err);
    }
  };

  const remove = async (g: Guest) => {
    if (!window.confirm(`Hapus ${g.guestName}? Link dan QR-nya tidak akan berlaku lagi.`)) return;
    try {
      await api(`/api/guests/${g.guestId}`, 'DELETE');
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

  const stats = [
    { label: 'Diundang', value: invited.length, note: paid?.maxGuests ? `dari ${paid.maxGuests} tamu` : 'undangan' },
    { label: 'Perkiraan porsi', value: sumPax(attending, 'rsvpPax'), note: maybe.length ? `+${sumPax(maybe, 'rsvpPax')} ragu-ragu` : 'orang akan hadir' },
    { label: 'Belum jawab', value: pending.length, note: 'undangan' },
    { label: 'Sudah datang', value: sumPax(arrived, 'checkedInPax'), note: 'orang' },
  ];
  const activeCheckin = checkinUrl?.invitationId === invitationId ? checkinUrl : null;

  return (
    <div className='space-y-6 pb-8'>
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3'>
        <div>
          <h1 className='text-xl lg:text-2xl font-bold'>Tamu</h1>
          <Link href='/dashboard/attendance' className='inline-flex items-center min-h-11 text-sm text-pink-400 hover:text-pink-300'>Lihat ucapan & RSVP umum</Link>
        </div>
        <select aria-label='Pilih undangan' value={invitationId} onChange={(e) => setPickedId(e.target.value)}
          className='min-h-11 px-4 rounded-xl bg-gray-800 border border-gray-700 text-sm'>
          {list.map((i) => (
            <option key={i.invitationId} value={i.invitationId}>
              {invitationTitle(i)}
            </option>
          ))}
        </select>
      </div>

      {!published && (
        <p className='p-4 rounded-xl bg-yellow-500/10 text-yellow-300 text-sm'>
          Undangan belum aktif. Tamu bisa dicatat dari sekarang, tapi link baru bisa dikirim setelah aktivasi.
        </p>
      )}

      <div className='grid grid-cols-2 lg:grid-cols-4 gap-3'>
        {stats.map((s) => (
          <div key={s.label} className='p-4 rounded-2xl bg-gray-800/50 border border-gray-700/50'>
            <p className='text-xs text-gray-400'>{s.label}</p>
            <p className='text-2xl font-bold'>{s.value}</p>
            <p className='text-xs text-gray-400'>{s.note}</p>
          </div>
        ))}
      </div>

      <div className='grid grid-cols-2 sm:flex gap-3'>
        <button onClick={() => togglePanel('add')} aria-expanded={openPanel === 'add'} className={primaryButton}>
          {openPanel === 'add' ? <X size={16} /> : <Plus size={16} />} {openPanel === 'add' ? 'Tutup' : 'Tambah tamu'}
        </button>
        <button onClick={() => togglePanel('checkin')} aria-expanded={openPanel === 'checkin'} className={secondaryButton}>
          {openPanel === 'checkin' ? <X size={16} /> : <QrCode size={16} />} {openPanel === 'checkin' ? 'Tutup' : 'Check-in QR'}
        </button>
      </div>

      {openPanel === 'checkin' && (
        <section id='panel-checkin' className='p-4 sm:p-5 rounded-2xl bg-gray-800/50 border border-gray-700/50 space-y-3'>
          <h2 className='font-bold flex items-center gap-2'><QrCode size={18} className='text-pink-500' /> Check-in hari H</h2>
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
              <button onClick={() => copy(activeCheckin.url)} className='flex items-center gap-2 px-4 py-2.5 rounded-xl bg-pink-600 text-sm font-semibold'><Copy size={16} /> Salin</button>
              <a href={activeCheckin.url} target='_blank' rel='noreferrer' className='flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-700 text-sm'><ExternalLink size={16} /> Buka</a>
              <button disabled={busy} onClick={() => prepareCheckin(true)} className='flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-700 text-sm disabled:opacity-50'><RefreshCw size={16} /> Ganti link</button>
            </div>
            <div className='border-t border-gray-700/50 pt-4 space-y-3'>
              <h3 className='font-bold flex items-center gap-2'><Monitor size={18} className='text-pink-500' /> Layar sapa</h3>
              <p className='text-sm text-gray-400'>
                Buka di TV atau laptop dekat pintu masuk. Nama tamu muncul begitu check-in. Link ini hanya menampilkan nama yang baru datang, tidak bisa dipakai untuk check-in.
              </p>
              <div className='flex flex-wrap gap-2'>
                <input readOnly value={activeCheckin.greetingUrl} aria-label='Link layar sapa' className={`${inputClass} sm:flex-1 sm:w-auto`} />
                <button onClick={() => copy(activeCheckin.greetingUrl)} className='flex items-center gap-2 px-4 py-2.5 rounded-xl bg-pink-600 text-sm font-semibold'><Copy size={16} /> Salin</button>
                <a href={activeCheckin.greetingUrl} target='_blank' rel='noreferrer' className='flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-700 text-sm'><ExternalLink size={16} /> Buka</a>
              </div>
            </div>
            </>
          ) : (
            <button disabled={busy} onClick={() => prepareCheckin(false)} className='px-5 py-2.5 rounded-xl bg-pink-600 text-sm font-semibold disabled:opacity-50'>
              Tampilkan link check-in dan layar sapa
            </button>
          )}
        </section>
      )}

      {openPanel === 'add' && (
        <section id='panel-add' className='p-4 sm:p-5 rounded-2xl bg-gray-800/50 border border-gray-700/50 space-y-4'>
          <h2 className='font-bold'>Tambah tamu</h2>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await addGuests([form])) {
                setForm({ ...form, name: '', phone: '' });
                nameRef.current?.focus();
              }
            }}
            className='grid grid-cols-2 lg:grid-cols-[2fr_1.5fr_1.2fr_6rem_auto] items-end gap-3'
          >
            <label className='col-span-2 lg:col-span-1 space-y-1.5 text-sm text-gray-300'>
              <span>Nama tamu</span>
              <input ref={nameRef} required maxLength={120} placeholder='Ahmad Setiawan' value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} />
            </label>
            <label className='col-span-2 lg:col-span-1 space-y-1.5 text-sm text-gray-300'>
              <span>Nomor WhatsApp (opsional)</span>
              <input type='tel' placeholder='08123456789' value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} />
            </label>
            <label className='space-y-1.5 text-sm text-gray-300'>
              <span>Grup (opsional)</span>
              <input placeholder='Kantor' value={form.group} onChange={(e) => setForm({ ...form, group: e.target.value })} className={inputClass} />
            </label>
            <label className='space-y-1.5 text-sm text-gray-300'>
              <span>Maks. orang</span>
              <input type='number' min={1} max={50} required value={form.maxPax} onChange={(e) => setForm({ ...form, maxPax: e.target.value })} className={inputClass} />
            </label>
            <button disabled={busy} className={`${primaryButton} col-span-2 lg:col-span-1`}>
              {busy ? <Loader2 size={16} className='animate-spin' /> : <Plus size={16} />} Simpan
            </button>
          </form>
          <div className='flex flex-wrap items-center gap-2 border-t border-gray-700/50 pt-4 text-sm text-gray-300'>
            <span className='w-full sm:w-auto sm:mr-1'>Tamunya banyak?</span>
            <button disabled={busy} onClick={() => fileRef.current?.click()} className={secondaryButton}><Upload size={16} /> Impor Excel</button>
            <button onClick={downloadTemplate} className='flex items-center gap-2 min-h-11 px-3 rounded-xl hover:bg-gray-700'><Download size={16} /> Unduh contoh file</button>
            <input ref={fileRef} type='file' accept='.xlsx,.xls,.csv' className='hidden' aria-label='File Excel daftar tamu'
              onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (file) importExcel(file); }} />
          </div>
        </section>
      )}

      <section className='rounded-2xl bg-gray-800/50 border border-gray-700/50'>
        <div className='p-4 sm:p-5 space-y-3 border-b border-gray-700/50'>
          <div className='flex flex-col sm:flex-row gap-2'>
            <div className='relative flex-1'>
              <Search size={16} className='absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400' />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder='Cari nama, grup, atau nomor' aria-label='Cari tamu' className={`${inputClass} pl-10`} />
            </div>
            <select aria-label='Gaya pesan WhatsApp' value={templateId} onChange={(e) => setTemplateId(e.target.value)} className='min-h-11 px-4 rounded-xl bg-gray-900/50 border border-gray-700 text-sm'>
              {MESSAGE_TEMPLATES.map((t) => <option key={t.id} value={t.id}>Pesan: {t.name}</option>)}
            </select>
            {hasCheckin && <button onClick={exportGuests} disabled={guests.length === 0} className={secondaryButton}><Download size={16} /> Unduh rekap</button>}
          </div>
          <div className='flex gap-2 overflow-x-auto scrollbar-hide'>
            {FILTERS.map((f) => (
              <button key={f.key} onClick={() => setFilter(f.key)} aria-pressed={filter === f.key}
                className={`min-h-11 px-3 rounded-lg text-sm whitespace-nowrap ${filter === f.key ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'}`}>
                {f.label} ({guests.filter((g) => matchesFilter(g, f.key)).length})
              </button>
            ))}
          </div>
        </div>

        {error ? (
          <div role='alert' className='p-10 text-center space-y-3'>
            <p className='text-gray-400'>{error.message}</p>
            <button onClick={() => mutate()} className='px-5 py-2 rounded-xl bg-pink-600 text-sm font-semibold'>Coba lagi</button>
          </div>
        ) : isLoading ? (
          <Loader2 className='w-7 h-7 my-12 mx-auto text-pink-500 animate-spin' />
        ) : visible.length === 0 ? (
          <p className='p-10 text-center text-gray-400 text-sm'>
            {guests.length === 0 ? 'Belum ada tamu. Tambahkan satu per satu atau impor dari Excel.' : 'Tidak ada tamu yang cocok.'}
          </p>
        ) : (
          <ul className='divide-y divide-gray-700/50'>
            {visible.map((g) => (
              <li key={g.guestId} className='p-4 flex flex-col sm:flex-row sm:items-center gap-3'>
                <div className='flex-1 min-w-0'>
                  <p className='font-medium truncate'>{g.guestName}</p>
                  <p className='text-xs text-gray-400 truncate'>
                    {[g.guestGroup, g.phone, `maks. ${g.maxPax} orang`, g.sentAt && 'WhatsApp dibuka'].filter(Boolean).join(' • ')}
                  </p>
                </div>
                <div className='flex flex-wrap items-center gap-2'>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${g.isWalkIn ? 'bg-blue-500/10 text-blue-400' : RSVP[g.rsvpStatus].style}`}>
                    {g.isWalkIn ? 'Tamu tambahan' : RSVP[g.rsvpStatus].label}{!g.isWalkIn && g.rsvpPax ? ` (${g.rsvpPax})` : ''}
                  </span>
                  {g.checkedInAt && (
                    <span className='px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap bg-pink-500/10 text-pink-400'>Datang ({g.checkedInPax})</span>
                  )}
                  <div className='flex ml-auto'>
                    {published && !g.isWalkIn && (
                      <>
                        {g.phone && (
                          <button onClick={() => sendWhatsApp(g)} aria-label={`Kirim WhatsApp ke ${g.guestName}`} title='Kirim WhatsApp' className='flex items-center gap-1.5 h-11 px-3 rounded-lg text-sm font-medium text-green-400 hover:bg-gray-700'><Send size={16} /> {g.sentAt ? 'Kirim lagi' : 'Kirim'}</button>
                        )}
                        <button onClick={() => copy(guestLink(g))} aria-label={`Salin link ${g.guestName}`} title='Salin link' className='flex items-center justify-center w-11 h-11 rounded-lg text-gray-300 hover:bg-gray-700'><Copy size={16} /></button>
                      </>
                    )}
                    <button onClick={() => remove(g)} aria-label={`Hapus ${g.guestName}`} title='Hapus' className='flex items-center justify-center w-11 h-11 rounded-lg text-red-400 hover:bg-gray-700'><Trash2 size={16} /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
