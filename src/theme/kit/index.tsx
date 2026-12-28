'use client';

// Bagian yang sama di semua tema baru. Tampilannya diatur CSS masing-masing tema lewat kelas `k-…`.
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Check, Copy, MapPin, Music, VolumeX } from 'lucide-react';
import type { AllInvitationData, InvitationEvent, InvitationGift } from '@/types/interface';
import { getInvitationView, type InvitationView } from '@/lib/invitation';
import GuestChat from './GuestChat';
import './kit.css';

export { OpenRsvpButton } from './GuestChat';

export interface ThemeProps {
  data: AllInvitationData;
  /** Dipasang di dalam bingkai HP, bukan memenuhi layar */
  isEditorMode?: boolean;
  /** Langsung ke isi undangan tanpa halaman pembuka */
  startOpen?: boolean;
}

export interface ThemeContext {
  data: AllInvitationData;
  view: InvitationView;
  guestName: string;
  /** Buku tamu tidak boleh terisi dari contoh atau pratinjau */
  isDemo: boolean;
  open: () => void;
}

interface ShellProps extends ThemeProps {
  name: string;
  fonts: string;
  /** Lama animasi pembuka, dalam milidetik */
  openMs?: number;
  cover: (ctx: ThemeContext) => ReactNode;
  children: (ctx: ThemeContext) => ReactNode;
}

export function ThemeShell({ data, isEditorMode = false, startOpen = false, name, fonts, openMs = 900, cover, children }: ShellProps) {
  const [phase, setPhase] = useState<'cover' | 'opening' | 'open'>(startOpen ? 'open' : 'cover');
  const [isPlaying, setIsPlaying] = useState(false);
  const [guestName, setGuestName] = useState('');
  const audioRef = useRef<HTMLAudioElement>(null);
  const view = useMemo(() => getInvitationView(data), [data]);

  useEffect(() => {
    setGuestName(new URLSearchParams(window.location.search).get('to') || '');
  }, []);

  useEffect(() => {
    if (phase !== 'opening') return;
    const timer = setTimeout(() => setPhase('open'), openMs);
    return () => clearTimeout(timer);
  }, [phase, openMs]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) audio.play().catch(() => {});
    else audio.pause();
  }, [isPlaying, data.invitationDataUser.audioUrl]);

  const ctx: ThemeContext = {
    data, view, guestName,
    isDemo: view.isSample || isEditorMode,
    open: () => {
      setIsPlaying(true);
      setPhase('opening');
    },
  };

  return (
    <div className={`tema tema-${name} ${fonts} ${isEditorMode ? 'tema-frame' : ''}`} data-phase={phase}>
      <div className='tema-page'>
        {phase !== 'open' && <div className='tema-cover' inert={phase === 'opening'}>{cover(ctx)}</div>}
        {phase !== 'cover' && <div className='tema-main'>{children(ctx)}</div>}
      </div>
      {phase !== 'cover' && (
        <button
          type='button'
          className='k-music'
          onClick={() => setIsPlaying(!isPlaying)}
          aria-label={isPlaying ? 'Matikan musik' : 'Putar musik'}
        >
          {isPlaying ? <Music size={18} /> : <VolumeX size={18} />}
        </button>
      )}
      {phase === 'open' && <GuestChat invitationId={data.invitationId} isDemo={ctx.isDemo} guestName={guestName} />}
      <audio ref={audioRef} src={data.invitationDataUser.audioUrl || '/audio/anugerah-terindah.mp3'} preload='none' loop />
    </div>
  );
}

export function GuestGreeting({ name }: { name: string }) {
  if (!name) return null;
  return (
    <p className='k-guest'>
      Kepada Yth.<br /><strong>{name}</strong>
    </p>
  );
}

/** Kalimat pembuka sesuai jenis acara */
export function openingText(view: InvitationView) {
  return {
    salam: view.info.salam ? 'Assalamu’alaikum Wr. Wb.' : 'Salam hangat,',
    body: view.isWedding
      ? 'Dengan bahagia kami mengundang Anda untuk hadir dan memberi doa restu di hari pernikahan kami.'
      : `Dengan senang hati kami mengundang Anda untuk hadir di ${view.title}.`,
  };
}

export interface Person {
  role: string;
  name: string;
  photo: string;
  parents: string;
  instagram: string;
}

/** Orang yang ditampilkan. Di luar pernikahan hanya muncul kalau ada yang bisa diceritakan. */
export function getPeople(data: AllInvitationData, view: InvitationView): Person[] {
  const u = data.invitationDataUser;
  const groom = {
    role: view.isWedding ? 'Mempelai pria' : view.info.personLabel,
    name: u.groomFullName || u.groomNickName,
    photo: u.groomPhotoUrl || '',
    parents: u.groomParentName ? `${view.isWedding ? 'Putra' : 'Putra/putri'} dari ${u.groomParentName}` : '',
    instagram: (u.groomInstagram || '').replace('@', ''),
  };
  if (!view.isWedding) return groom.name && (groom.photo || groom.parents || groom.instagram) ? [groom] : [];
  return [groom, {
    role: 'Mempelai wanita',
    name: u.brideFullName || u.brideNickName,
    photo: u.bridePhotoUrl || '',
    parents: u.brideParentName ? `Putri dari ${u.brideParentName}` : '',
    instagram: (u.brideInstagram || '').replace('@', ''),
  }];
}

export function Instagram({ name }: { name: string }) {
  if (!name) return null;
  return <a className='k-link' href={`https://instagram.com/${name}`} target='_blank' rel='noopener noreferrer'>@{name}</a>;
}

/** Potongan tanggal WIB untuk tipografi besar */
export function dateParts(iso?: string) {
  const date = new Date(iso || '');
  if (Number.isNaN(date.getTime())) return null;
  const part = (options: Intl.DateTimeFormatOptions) => date.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', ...options });
  return {
    weekday: part({ weekday: 'long' }),
    day: part({ day: 'numeric' }),
    dayPadded: part({ day: '2-digit' }),
    month: part({ month: 'long' }),
    monthNumber: part({ month: '2-digit' }),
    year: part({ year: 'numeric' }),
  };
}

export function useCountdown(target?: string) {
  const [now, setNow] = useState(0); // 0 sampai terpasang, supaya hasil server dan browser sama
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const diff = now ? Math.max(0, (new Date(target || '').getTime() || 0) - now) : 0;
  return {
    Hari: Math.floor(diff / 86400000),
    Jam: Math.floor(diff / 3600000) % 24,
    Menit: Math.floor(diff / 60000) % 60,
    Detik: Math.floor(diff / 1000) % 60,
  };
}

export function Countdown({ target }: { target?: string }) {
  const left = useCountdown(target);
  return (
    <dl className='k-count'>
      {Object.entries(left).map(([label, value]) => (
        <div key={label}>
          <dd>{String(value).padStart(2, '0')}</dd>
          <dt>{label}</dt>
        </div>
      ))}
    </dl>
  );
}

export function Place({ event }: { event: InvitationEvent }) {
  return (
    <div className='k-place' data-bagian='event'>
      <p><strong>{event.location || 'Lokasi menyusul'}</strong></p>
      {event.locationDetail && <p>{event.locationDetail}</p>}
      {event.mapsUrl && (
        <a className='k-button' href={event.mapsUrl} target='_blank' rel='noopener noreferrer'>
          <MapPin size={16} aria-hidden='true' /> Buka peta
        </a>
      )}
    </div>
  );
}

export function Photos({ photos }: { photos: string[] }) {
  return (
    <ul className='k-photos' data-bagian='gallery'>
      {photos.map((photo, i) => (
        <li key={`${photo}-${i}`}><img src={photo} alt={`Foto ${i + 1}`} loading='lazy' decoding='async' /></li>
      ))}
    </ul>
  );
}

function CopyRow({ title, number, owner }: { title: string; number: string; owner?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  return (
    <li className='k-gift'>
      <div>
        <p>{title}</p>
        <p className='k-number'>{number}</p>
        {owner && <p>a.n. {owner}</p>}
      </div>
      <button type='button' className='k-button' onClick={copy}>
        {copied ? <Check size={16} aria-hidden='true' /> : <Copy size={16} aria-hidden='true' />} {copied ? 'Tersalin' : 'Salin'}
      </button>
    </li>
  );
}

export function hasGifts(gift?: InvitationGift) {
  return !!(gift?.address || gift?.invitationGiftBank?.length || gift?.invitationGiftWallet?.length);
}

export function Gifts({ gift }: { gift: InvitationGift }) {
  const accounts = (gift.invitationGiftBank || []).flatMap((b) => b.account || []);
  const wallets = (gift.invitationGiftWallet || []).flatMap((w) => w.address || []);
  return (
    <ul className='k-gifts' data-bagian='gift'>
      {accounts.map((a, i) => <CopyRow key={`b${i}`} title={a.bankName} number={a.accountNumber || ''} owner={a.accountName} />)}
      {wallets.map((w, i) => <CopyRow key={`w${i}`} title={w.walletName} number={w.walletNumber || ''} owner={w.walletHolder} />)}
      {gift.address && <CopyRow title='Alamat kirim hadiah' number={gift.address} />}
    </ul>
  );
}

export function MadeBy() {
  return <p className='k-made'>Dibuat dengan <a href='https://janjikita.art'>Janji Kita</a></p>;
}
