'use client';

import { useEffect, useRef, useState } from 'react';
import { Maximize, WifiOff } from 'lucide-react';
import GreetingView from './GreetingView';

interface Arrival {
  guestId: string;
  guestName: string;
  checkedInAt: string;
}
type Greeted = { id: string; name: string };

const POLL = 2500;
const SHOW = 8000;
const SHOW_BUSY = 4000; // masih ada tamu lain yang menunggu disapa
const arrivalKey = (a: Arrival) => `${a.guestId}@${a.checkedInAt}`;
const button = 'flex min-h-12 items-center gap-2 rounded-full bg-white px-5 font-semibold text-[#1d2b6b] shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white';

/** Layar sapa di pintu masuk: menyapa tamu begitu check-in-nya tersimpan */
export default function GreetingScreen({ greetingKey, title, isWedding }: { greetingKey: string; title: string; isWedding: boolean }) {
  const [recent, setRecent] = useState<Arrival[]>([]);
  const [queue, setQueue] = useState<Greeted[]>([]);
  const [state, setState] = useState<'ok' | 'offline' | 'invalid'>('ok');
  const [controls, setControls] = useState(true);
  const seenRef = useRef<Set<string> | null>(null); // null = belum pernah memuat
  const current = queue[0] || null;

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    let failures = 0;
    const poll = async () => {
      let next: 'ok' | 'offline' | 'invalid' = 'offline';
      try {
        const res = await fetch(`/api/sapa/${encodeURIComponent(greetingKey)}`, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
        if (res.status === 404) next = 'invalid';
        else if (res.ok) {
          const { data } = (await res.json()) as { data: Arrival[] };
          if (stopped) return;
          next = 'ok';
          setRecent(data);
          // Tamu yang datang sebelum layar dibuka tidak disapa ulang
          const seen = seenRef.current;
          const fresh = seen ? data.filter((a) => !seen.has(arrivalKey(a))).reverse() : [];
          seenRef.current = new Set([...(seen || []), ...data.map(arrivalKey)]);
          if (fresh.length) setQueue((prev) => [...prev, ...fresh.map((a) => ({ id: arrivalKey(a), name: a.guestName }))]);
        }
      } catch {
        // Sinyal hilang: dicoba lagi di putaran berikutnya
      }
      if (stopped) return;
      failures = next === 'offline' ? failures + 1 : 0;
      if (next !== 'offline' || failures >= 3) setState(next);
      if (next !== 'invalid') timer = setTimeout(poll, POLL);
    };
    poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [greetingKey]);

  const busy = queue.length > 1;
  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => setQueue((prev) => prev.slice(1)), busy ? SHOW_BUSY : SHOW);
    return () => clearTimeout(timer);
  }, [current, busy]);

  // Layar jangan mati sendiri di tengah acara
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let closed = false;
    const keepAwake = async () => {
      if (document.hidden || !('wakeLock' in navigator)) return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (closed) next.release();
        else lock = next;
      } catch {
        // Ditolak, misalnya karena mode hemat baterai
      }
    };
    keepAwake();
    document.addEventListener('visibilitychange', keepAwake);
    return () => {
      closed = true;
      document.removeEventListener('visibilitychange', keepAwake);
      lock?.release();
    };
  }, []);

  // Tombol muncul saat kursor bergerak atau layar disentuh, lalu hilang lagi
  useEffect(() => {
    let timer = setTimeout(() => setControls(false), 6000);
    const wake = () => {
      setControls(true);
      clearTimeout(timer);
      timer = setTimeout(() => setControls(false), 4000);
    };
    const events = ['pointermove', 'pointerdown', 'keydown'] as const;
    events.forEach((name) => window.addEventListener(name, wake));
    return () => {
      clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, wake));
    };
  }, []);

  if (state === 'invalid') {
    return (
      <div role='alert' className='kertas-asli flex h-dvh flex-col items-center justify-center gap-3 bg-[#1d2b6b] p-6 text-center text-[#fffdf6]'>
        <p className='judul text-4xl'>Link layar sapa sudah diganti</p>
        <p className='max-w-md text-lg'>Buka link terbaru dari halaman Tamu di dashboard, bagian Check-in QR.</p>
      </div>
    );
  }

  return (
    <main className={`kertas-asli relative h-dvh ${controls ? '' : 'cursor-none'}`}>
      <p role='status' className='sr-only'>{current ? `Selamat datang, ${current.name}` : ''}</p>
      <GreetingView title={title} isWedding={isWedding} guest={current} recent={recent.slice(0, 4).map((a) => a.guestName)} />
      {state === 'offline' && (
        <p role='alert' className='absolute left-5 top-5 z-10 flex items-center gap-2 rounded-full bg-[#ffc93c] px-4 py-2 font-medium text-[#1d2b6b]'>
          <WifiOff size={18} aria-hidden='true' /> Menunggu koneksi
        </p>
      )}
      <div className={`absolute right-5 top-5 z-10 flex flex-wrap justify-end gap-3 transition-opacity focus-within:opacity-100 ${controls ? '' : 'pointer-events-none opacity-0'}`}>
        <button type='button' className={button} onClick={() => setQueue((prev) => [...prev, { id: `contoh-${Date.now()}`, name: 'Nama Tamu' }])}>
          Coba sapaan
        </button>
        <button
          type='button' className={button}
          onClick={() => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch(() => {})}
        >
          <Maximize size={18} aria-hidden='true' /> Layar penuh
        </button>
      </div>
    </main>
  );
}
