'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Camera, CameraOff, CheckCircle, CloudOff, Loader2, Search, UserPlus } from 'lucide-react';
import type { CheckinGuest } from '@/types/guest';
import QrScanner from './QrScanner';

interface QueuedCheckin {
  guestId: string;
  pax: number;
}
type Notice = { tone: 'ok' | 'warn' | 'error'; text: string };

const RSVP_LABEL = {
  PENDING: 'Belum konfirmasi',
  ATTENDING: 'Hadir',
  NOT_ATTENDING: 'Tidak hadir',
  MAYBE: 'Ragu-ragu',
};
const TONE = {
  ok: 'bg-green-600',
  warn: 'bg-yellow-600',
  error: 'bg-red-600',
};
const time = (iso: string) =>
  new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

export default function CheckinStation({ token }: { token: string }) {
  const url = `/api/checkin/${encodeURIComponent(token)}`;
  const queueKey = `janjikita-checkin-${token}`;

  const [guests, setGuests] = useState<CheckinGuest[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [scanning, setScanning] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pax, setPax] = useState(1);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busy, setBusy] = useState(false);
  const [walkInName, setWalkInName] = useState<string | null>(null);
  const [queueSize, setQueueSize] = useState(0);
  const queueRef = useRef<QueuedCheckin[]>([]);
  const flushingRef = useRef(false);
  const doneCodeRef = useRef({ code: '', seenAt: 0 });

  const setQueue = useCallback((next: QueuedCheckin[]) => {
    queueRef.current = next;
    setQueueSize(next.length);
    try {
      localStorage.setItem(queueKey, JSON.stringify(next));
    } catch {
      // Penyimpanan penuh/diblokir: antrean tetap ada di memori
    }
  }, [queueKey]);

  const applyGuest = useCallback((guest: CheckinGuest) => {
    setGuests((prev) => prev.map((g) => (g.guestId === guest.guestId ? guest : g)));
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      // Yang masih antre belum diketahui server, jadi jangan tampil "belum datang"
      const queued = new Map(queueRef.current.map((q) => [q.guestId, q.pax]));
      setGuests(
        (result.data as CheckinGuest[]).map((g) =>
          queued.has(g.guestId) && !g.checkedInAt
            ? { ...g, checkedInAt: new Date().toISOString(), checkedInPax: queued.get(g.guestId)! }
            : g
        )
      );
      setLoadState('ready');
    } catch (error) {
      // Daftar yang sudah tampil tetap dipakai kalau sinyal hilang
      setLoadError(error instanceof Error && error.message !== 'Failed to fetch'
        ? error.message : 'Gagal memuat daftar tamu. Periksa koneksi internet.');
      setLoadState((s) => (s === 'ready' ? 'ready' : 'error'));
    }
  }, [url]);

  /** Kirim satu check-in. false berarti belum sampai ke server dan perlu diulang. */
  const send = useCallback(async (item: QueuedCheckin) => {
    let res: Response;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
    } catch {
      return false;
    }
    if (res.status >= 500) return false;
    const result = await res.json().catch(() => ({}));
    if (result.data) applyGuest(result.data);
    if (res.status === 409) {
      setNotice({
        tone: 'warn',
        text: `${result.data.guestName} sudah check-in pukul ${time(result.data.checkedInAt)}`,
      });
    } else if (!res.ok) {
      setNotice({ tone: 'error', text: result.error || 'Check-in ditolak' });
      load();
    }
    return true;
  }, [url, applyGuest, load]);

  const flush = useCallback(async () => {
    if (flushingRef.current) return;
    flushingRef.current = true;
    try {
      while (queueRef.current.length > 0) {
        const item = queueRef.current[0];
        if (!(await send(item))) break;
        setQueue(queueRef.current.filter((q) => q !== item));
      }
    } finally {
      flushingRef.current = false;
    }
  }, [send, setQueue]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(queueKey) || '[]');
      if (Array.isArray(saved)) setQueue(saved);
    } catch {
      // Antrean rusak diabaikan
    }
    flush().then(load);
    const timer = setInterval(() => {
      if (!document.hidden) flush().then(load);
    }, 15000);
    window.addEventListener('online', flush);
    return () => {
      clearInterval(timer);
      window.removeEventListener('online', flush);
    };
  }, [queueKey, setQueue, flush, load]);

  const select = (guest: CheckinGuest) => {
    setSelectedId(guest.guestId);
    setPax(guest.checkedInPax || guest.rsvpPax || 1);
    setNotice(null);
  };

  const handleCode = (raw: string) => {
    if (selectedId) return;
    const code = raw.trim().toUpperCase();
    // QR yang baru selesai diproses diabaikan sampai lepas dari kamera 3 detik
    const done = doneCodeRef.current;
    if (done.code === code && Date.now() - done.seenAt < 3000) {
      done.seenAt = Date.now();
      return;
    }
    const guest = guests.find((g) => g.guestCode === code);
    if (guest) {
      navigator.vibrate?.(80);
      select(guest);
    } else {
      setNotice({ tone: 'error', text: 'QR tidak ada di daftar tamu acara ini' });
    }
  };

  const checkIn = async (guest: CheckinGuest) => {
    const item = { guestId: guest.guestId, pax };
    doneCodeRef.current = { code: guest.guestCode, seenAt: Date.now() };
    applyGuest({ ...guest, checkedInAt: new Date().toISOString(), checkedInPax: pax });
    setSelectedId(null);
    setQuery('');
    setNotice({ tone: 'ok', text: `${guest.guestName} • ${pax} orang` });
    setQueue([...queueRef.current, item]);
    await flush();
  };

  const undo = async (guest: CheckinGuest) => {
    setBusy(true);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'undo', guestId: guest.guestId }),
      });
      if (!res.ok) throw new Error();
      setQueue(queueRef.current.filter((q) => q.guestId !== guest.guestId));
      applyGuest({ ...guest, checkedInAt: null, checkedInPax: null });
      setSelectedId(null);
      setNotice({ tone: 'warn', text: `Check-in ${guest.guestName} dibatalkan` });
    } catch {
      setNotice({ tone: 'error', text: 'Pembatalan butuh koneksi internet. Coba lagi.' });
    } finally {
      setBusy(false);
    }
  };

  const addWalkIn = async () => {
    if (!walkInName?.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'walk-in', name: walkInName, pax }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error();
      setGuests((prev) => [...prev, result.data]);
      setWalkInName(null);
      setNotice({ tone: 'ok', text: `${result.data.guestName} • ${pax} orang` });
    } catch {
      setNotice({ tone: 'error', text: 'Tamu tambahan butuh koneksi internet. Coba lagi.' });
    } finally {
      setBusy(false);
    }
  };

  const arrived = guests.filter((g) => g.checkedInAt);
  const arrivedPax = arrived.reduce((sum, g) => sum + (g.checkedInPax || 0), 0);
  const selected = guests.find((g) => g.guestId === selectedId);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return guests
      .filter((g) => !q || g.guestName.toLowerCase().includes(q) || g.guestCode.toLowerCase().includes(q)
        || g.guestGroup?.toLowerCase().includes(q))
      .slice(0, 50);
  }, [guests, query]);

  const paxPicker = (
    <div className='flex items-center justify-center gap-6'>
      <button type='button' aria-label='Kurangi' disabled={pax <= 1} onClick={() => setPax(pax - 1)}
        className='w-14 h-14 rounded-full bg-gray-700 text-2xl disabled:opacity-30'>−</button>
      <div className='text-center w-16'>
        <p className='text-4xl font-bold'>{pax}</p>
        <p className='text-xs text-gray-400'>orang</p>
      </div>
      <button type='button' aria-label='Tambah' disabled={pax >= 50} onClick={() => setPax(pax + 1)}
        className='w-14 h-14 rounded-full bg-gray-700 text-2xl disabled:opacity-30'>+</button>
    </div>
  );

  if (loadState !== 'ready') {
    return (
      <div className='min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center gap-4 p-6 text-center'>
        {loadState === 'loading' ? (
          <Loader2 className='w-8 h-8 text-pink-500 animate-spin' />
        ) : (
          <>
            <p role='alert'>{loadError}</p>
            <button onClick={load} className='px-6 py-3 rounded-xl bg-pink-600 font-semibold'>Coba lagi</button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-900 text-white'>
      <div className='max-w-lg mx-auto p-4 pb-12 space-y-4'>
        <header className='flex items-end justify-between pt-2'>
          <h1 className='text-xl font-bold'>Check-in Tamu</h1>
          <p className='text-right text-sm text-gray-400'>
            <span className='text-2xl font-bold text-white'>{arrivedPax}</span> orang datang
            <br />{arrived.length} dari {guests.length} undangan
          </p>
        </header>

        {queueSize > 0 && (
          <p role='status' className='flex items-center gap-2 p-3 rounded-xl bg-yellow-500/10 text-yellow-300 text-sm'>
            <CloudOff size={16} className='flex-shrink-0' />
            {queueSize} check-in menunggu koneksi. Jangan tutup halaman ini.
          </p>
        )}

        {notice && (
          <p role='status' className={`p-4 rounded-xl font-semibold ${TONE[notice.tone]}`}>{notice.text}</p>
        )}

        <button
          onClick={() => setScanning(!scanning)}
          className='w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-pink-600 font-bold'
        >
          {scanning ? <CameraOff size={20} /> : <Camera size={20} />}
          {scanning ? 'Tutup kamera' : 'Scan QR tamu'}
        </button>
        {scanning && <QrScanner onCode={handleCode} />}

        <div className='relative'>
          <Search size={18} className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-500' />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Cari nama, kode, atau grup'
            aria-label='Cari tamu'
            className='w-full pl-11 pr-4 py-3.5 rounded-2xl bg-gray-800 border border-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-pink-500'
          />
        </div>

        <ul className='divide-y divide-gray-800'>
          {results.map((g) => (
            <li key={g.guestId}>
              <button onClick={() => select(g)} className='w-full flex items-center justify-between gap-3 py-3 text-left'>
                <span className='min-w-0'>
                  <span className='block font-medium truncate'>{g.guestName}</span>
                  <span className='block text-xs text-gray-400 truncate'>
                    {[g.guestGroup, g.isWalkIn ? 'Tamu tambahan' : RSVP_LABEL[g.rsvpStatus]].filter(Boolean).join(' • ')}
                  </span>
                </span>
                {g.checkedInAt && (
                  <span className='flex items-center gap-1 text-sm text-green-400 flex-shrink-0'>
                    <CheckCircle size={16} /> {g.checkedInPax} orang
                  </span>
                )}
              </button>
            </li>
          ))}
          {results.length === 0 && <li className='py-8 text-center text-gray-500 text-sm'>Tamu tidak ditemukan</li>}
        </ul>

        <button
          onClick={() => { setPax(1); setWalkInName(query); }}
          className='w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl border border-gray-700 text-gray-300'
        >
          <UserPlus size={18} /> Tamu tidak ada di daftar
        </button>
      </div>

      {(selected || walkInName !== null) && (
        <div className='fixed inset-0 z-50 bg-black/70 flex items-end sm:items-center justify-center'>
          <div role='dialog' aria-modal='true' aria-label='Check-in'
            className='w-full max-w-lg bg-gray-800 rounded-t-3xl sm:rounded-3xl p-6 space-y-6'>
            {selected ? (
              <div className='text-center'>
                <h2 className='text-2xl font-bold break-words'>{selected.guestName}</h2>
                <p className='text-sm text-gray-400'>
                  {[selected.guestGroup, `RSVP: ${RSVP_LABEL[selected.rsvpStatus]}`, `jatah ${selected.maxPax} orang`].filter(Boolean).join(' • ')}
                </p>
              </div>
            ) : (
              <input autoFocus value={walkInName ?? ''} onChange={(e) => setWalkInName(e.target.value)}
                placeholder='Nama tamu' aria-label='Nama tamu tambahan' maxLength={120}
                className='w-full px-4 py-3.5 rounded-2xl bg-gray-900 border border-gray-700 text-lg' />
            )}

            {selected?.checkedInAt ? (
              <>
                <p className='p-4 rounded-xl bg-yellow-600 text-center font-semibold'>
                  Sudah check-in pukul {time(selected.checkedInAt)} ({selected.checkedInPax} orang)
                </p>
                <button disabled={busy} onClick={() => undo(selected)}
                  className='w-full py-3 rounded-2xl border border-red-500/50 text-red-400 disabled:opacity-50'>
                  Batalkan check-in
                </button>
              </>
            ) : (
              <>
                {paxPicker}
                <button
                  disabled={busy || (!selected && !walkInName?.trim())}
                  onClick={() => (selected ? checkIn(selected) : addWalkIn())}
                  className='w-full py-4 rounded-2xl bg-green-600 text-lg font-bold disabled:opacity-50'
                >
                  Check-in
                </button>
              </>
            )}
            <button onClick={() => {
              if (selected) doneCodeRef.current = { code: selected.guestCode, seenAt: Date.now() };
              setSelectedId(null);
              setWalkInName(null);
            }} className='w-full py-2 text-gray-400'>
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
