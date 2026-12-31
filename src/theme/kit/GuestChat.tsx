'use client';

import { Fragment, useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import useSWR from 'swr';
import { MessageCircle, Send, X } from 'lucide-react';
import type { GuestBook } from '@/types/interface';
import './chat.css';
import { TombolTema } from './Elemen';

type Status = GuestBook['attendanceStatus'];
type ChatMessage = Pick<GuestBook, 'guestId' | 'guestName' | 'message' | 'createdAt'>;
interface Answer {
  name: string;
  status: Status;
  pax: number;
}

export interface GuestChatProps {
  invitationId: string;
  /** Contoh dan pratinjau: tidak ada yang dikirim ke server */
  isDemo?: boolean;
  /** Nama tamu dari link undangan */
  guestName?: string;
  /** Kalau diisi, jumlah pesan baru diteruskan ke sini dan tombol mengambangnya tidak ditampilkan */
  onUnread?: (jumlah: number) => void;
}

const OPEN_EVENT = 'buka-rsvp';
const STATUS: Record<Status, string> = { ATTENDING: 'Hadir', MAYBE: 'Ragu-ragu', NOT_ATTENDING: 'Tidak hadir' };
const NAME_COLORS = ['#00695c', '#1565c0', '#7b1fa2', '#c2185b', '#a84300', '#4e6b00', '#5d4037'];
const DEMO_MESSAGES: ChatMessage[] = [
  { guestId: 'd1', guestName: 'Rina', message: 'Selamat ya! Semoga acaranya lancar.', createdAt: new Date(Date.now() - 7200000).toISOString() },
  { guestId: 'd2', guestName: 'Pak Joko', message: 'Kami sekeluarga pasti datang.', createdAt: new Date(Date.now() - 3600000).toISOString() },
];

const nameColor = (name: string) => NAME_COLORS[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % NAME_COLORS.length];
const describe = (a: Answer) => (a.status === 'NOT_ATTENDING' ? STATUS[a.status] : `${STATUS[a.status]}, ${a.pax} orang`);
const formatTime = (iso: string) => new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

function formatDay(iso: string) {
  const day = new Date(iso).toDateString();
  if (day === new Date().toDateString()) return 'Hari ini';
  if (day === new Date(Date.now() - 86400000).toDateString()) return 'Kemarin';
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}

function store(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

async function request(url: string, body?: object) {
  const res = await fetch(url, body && {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error('Permintaan gagal');
  return (await res.json()).data;
}

/** Tombol di dalam halaman undangan yang membuka jendela RSVP */
export function OpenRsvpButton({ className = 'k-button' }: { className?: string }) {
  return (
    <TombolTema className={className} onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} ikon={<MessageCircle size={18} aria-hidden='true' />}>Isi RSVP dan ucapan</TombolTema>
  );
}

/** RSVP dan ucapan bergaya WhatsApp. Satu tombol mengambang per undangan, sama di semua tema. */
export default function GuestChat({ invitationId, isDemo = false, guestName = '', onUnread }: GuestChatProps) {
  const answerKey = `rsvp-${invitationId}`;
  const readKey = `rsvp-dibaca-${invitationId}`;
  const [isOpen, setIsOpen] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null); // jawaban yang sudah terkirim
  const [editing, setEditing] = useState(false);
  const [mine, setMine] = useState<string[]>([]);
  const [readUntil, setReadUntil] = useState(''); // waktu pesan terakhir yang sudah dilihat
  const [demoMessages, setDemoMessages] = useState(DEMO_MESSAGES);

  const [name, setName] = useState('');
  const [status, setStatus] = useState<Status | null>(null);
  const [pax, setPax] = useState(1);
  const [maxPax, setMaxPax] = useState(6);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const codeRef = useRef(''); // kode tamu dari link personal
  const listRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const { data, error: loadError, mutate } = useSWR<ChatMessage[]>(
    isDemo ? null : `/api/guest-book/${invitationId}`, request, { refreshInterval: isOpen ? 5000 : 30000 }
  );
  const messages = isDemo ? demoMessages : data || [];
  const newest = messages[messages.length - 1]?.createdAt || '';
  const unread = isOpen ? 0 : messages.filter((m) => m.createdAt > readUntil && !mine.includes(m.guestId)).length;

  useEffect(() => onUnread?.(unread), [onUnread, unread]);

  const fill = useCallback((a: Answer) => {
    setAnswer(a);
    setName(a.name);
    setStatus(a.status);
    setPax(a.pax);
  }, []);

  useEffect(() => {
    if (guestName) setName(guestName);
  }, [guestName]);

  useEffect(() => {
    if (isDemo) return;
    try {
      setReadUntil(localStorage.getItem(readKey) || '');
      const saved = JSON.parse(localStorage.getItem(answerKey) || 'null');
      if (saved) {
        fill(saved.answer);
        setMine(saved.mine);
      }
    } catch {}
    const code = new URLSearchParams(window.location.search).get('g');
    if (!code) return;
    let cancelled = false;
    request(`/api/rsvp/${encodeURIComponent(code)}`)
      .then((guest) => {
        if (cancelled || guest.invitationId !== invitationId) return;
        codeRef.current = guest.guestCode;
        setMaxPax(guest.maxPax);
        if (guest.rsvpStatus === 'PENDING') {
          // HP yang sama bisa dipakai tamu lain: jangan pakai jawaban yang tersimpan
          setAnswer(null);
          setStatus(null);
          setPax(1);
          setName(guest.guestName);
        } else fill({ name: guest.guestName, status: guest.rsvpStatus, pax: guest.rsvpPax || 1 });
      })
      .catch(() => {}); // link tanpa kode yang sah tetap bisa mengisi biasa
    return () => {
      cancelled = true;
    };
  }, [answerKey, fill, invitationId, isDemo, readKey]);

  useEffect(() => {
    const open = () => setIsOpen(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setIsOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  // Selama terbuka, semua pesan dianggap sudah dibaca
  useEffect(() => {
    if (!isOpen) return;
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
    if (!newest) return;
    setReadUntil(newest);
    if (!isDemo) store(readKey, newest);
  }, [isOpen, newest, isDemo, readKey]);

  const asking = !answer || editing;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const message = text.trim();
    if (!name.trim()) return setError('Isi nama Anda dulu.');
    if (!status) return setError('Pilih hadir, ragu-ragu, atau tidak hadir.');
    if (!asking && !message) return setError('Tulis pesannya dulu.');
    setError('');
    setSending(true);
    const next: Answer = { name: name.trim(), status, pax: status === 'NOT_ATTENDING' ? 1 : Math.min(pax, maxPax) };
    try {
      let saved: ChatMessage;
      if (isDemo) {
        saved = { guestId: `d${Date.now()}`, guestName: next.name, message, createdAt: new Date().toISOString() };
        if (message) setDemoMessages((old) => [...old, saved]);
      } else {
        // Daftar tamu dulu: aman diulang, jadi mencoba lagi tidak menggandakan pesan
        if (asking && codeRef.current) await request(`/api/rsvp/${codeRef.current}`, { status, pax: next.pax });
        saved = await request(`/api/guest-book/${invitationId}`, {
          guestName: next.name, attendanceStatus: status, guestCount: status === 'NOT_ATTENDING' ? 0 : next.pax, message,
        });
        if (message) mutate((old = []) => [...old, saved], { revalidate: false });
      }
      const ids = [...mine, saved.guestId];
      setMine(ids);
      fill(next);
      setEditing(false);
      setText('');
      if (!isDemo) store(answerKey, JSON.stringify({ answer: next, mine: ids }));
    } catch {
      setError('Belum terkirim. Periksa koneksi Anda, lalu coba lagi.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className='wa'>
      {!onUnread && <button
        type='button'
        className='wa-fab'
        onClick={() => setIsOpen(true)}
        aria-label={unread ? `RSVP dan ucapan, ${unread} belum dibaca` : 'RSVP dan ucapan'}
      >
        <MessageCircle size={24} aria-hidden='true' />
        {unread > 0 && <span className='wa-badge'>{unread > 99 ? '99+' : unread}</span>}
      </button>}

      {isOpen && (
        <div className='wa-overlay' onClick={() => setIsOpen(false)}>
          <div className='wa-window' role='dialog' aria-modal='true' aria-label='RSVP dan ucapan' onClick={(e) => e.stopPropagation()}>
            <div className='wa-head'>
              <span className='wa-logo'><MessageCircle size={20} aria-hidden='true' /></span>
              <div>
                <strong>RSVP &amp; ucapan</strong>
                <span>{messages.length} pesan</span>
              </div>
              <button type='button' ref={closeRef} onClick={() => setIsOpen(false)} aria-label='Tutup'><X size={22} /></button>
            </div>

            <div className='wa-list' ref={listRef} tabIndex={0} role='log' aria-label='Ucapan tamu'>
              {messages.length === 0 && (
                <p className='wa-chip'>
                  {loadError ? 'Ucapan belum bisa dimuat.' : !isDemo && !data ? 'Memuat ucapan…' : 'Belum ada ucapan. Jadilah yang pertama!'}
                </p>
              )}
              {messages.map((m, i) => {
                const day = formatDay(m.createdAt);
                const isMine = mine.includes(m.guestId);
                return (
                  <Fragment key={m.guestId}>
                    {(i === 0 || day !== formatDay(messages[i - 1].createdAt)) && <p className='wa-chip'>{day}</p>}
                    <div className={`wa-bubble ${isMine ? 'wa-mine' : ''}`}>
                      {!isMine && <strong style={{ color: nameColor(m.guestName) }}>{m.guestName}</strong>}
                      <p>{m.message}</p>
                      <time dateTime={m.createdAt}>{formatTime(m.createdAt)}</time>
                    </div>
                  </Fragment>
                );
              })}
            </div>

            <form className='wa-form' onSubmit={submit} noValidate>
              {asking ? (
                <>
                  <input
                    className='wa-input' value={name} onChange={(e) => setName(e.target.value)}
                    placeholder='Nama Anda' aria-label='Nama Anda' maxLength={100} autoComplete='name'
                  />
                  <div className='wa-choice' role='group' aria-label='Kehadiran'>
                    {(Object.keys(STATUS) as Status[]).map((s) => (
                      <button key={s} type='button' aria-pressed={status === s} onClick={() => setStatus(s)}>{STATUS[s]}</button>
                    ))}
                  </div>
                  {status && status !== 'NOT_ATTENDING' && maxPax > 1 && (
                    <label className='wa-pax'>
                      Jumlah orang
                      <select value={Math.min(pax, maxPax)} onChange={(e) => setPax(Number(e.target.value))}>
                        {Array.from({ length: maxPax }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
                      </select>
                    </label>
                  )}
                </>
              ) : (
                <p className='wa-answer' role='status'>
                  <span>Jawaban Anda: <strong>{describe(answer)}</strong></span>
                  <button type='button' onClick={() => setEditing(true)}>Ubah</button>
                </p>
              )}
              {error && <p role='alert' className='wa-error'>{error}</p>}
              <div className='wa-send'>
                <textarea
                  className='wa-input' rows={1} value={text} onChange={(e) => setText(e.target.value)} maxLength={500}
                  placeholder={asking ? 'Ucapan (opsional)' : 'Tulis ucapan'} aria-label='Ucapan, terlihat oleh tamu lain'
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' || e.shiftKey || e.nativeEvent.isComposing) return;
                    e.preventDefault();
                    e.currentTarget.form?.requestSubmit();
                  }}
                />
                <button type='submit' disabled={sending} aria-label={sending ? 'Mengirim' : 'Kirim'}><Send size={20} aria-hidden='true' /></button>
              </div>
              {isDemo && <p className='wa-note'>Ini contoh, jawaban tidak disimpan.</p>}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
