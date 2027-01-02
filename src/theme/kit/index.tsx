'use client';

// Bagian yang sama di semua tema baru. Tampilannya diatur CSS masing-masing tema lewat kelas `k-…`.
import { createContext, use, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Check, Copy, MapPin } from 'lucide-react';
import type { AllInvitationData, InvitationEvent, InvitationGift } from '@/types/interface';
import { getInvitationView, type InvitationView } from '@/lib/invitation';
import { bacaSusunan, dilepas, type Susunan } from '@/lib/susunan';
import { useCountdown } from '@/hooks/useCountdown';
import GuestChat from './GuestChat';
import Navigasi from './Navigasi';
import { VARIAN } from '../varian';
import { Di, El, KalimatProvider, TautanTema, Tulis, useEl } from './Elemen';
import Tempelan, { GayaSusun } from './Tempelan';
import './kit.css';

export { OpenRsvpButton } from './GuestChat';
export { El, Hias, TombolTema, Tulis, useEl, useKalimat } from './Elemen';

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
  isEditor: boolean;
  susunan: Susunan;
  open: () => void;
}

interface ShellProps extends ThemeProps {
  name: string;
  fonts: string;
  /** Lama animasi pembuka, dalam milidetik */
  openMs?: number;
  cover: (ctx: ThemeContext) => ReactNode;
  children: (ctx: ThemeContext) => ReactNode;
  /** Bagian yang ada di navigasi bawah; kosong = menurut isi undangannya */
  tujuan?: string[];
}

export function ThemeShell({ data, isEditorMode = false, startOpen = false, name, fonts, openMs = 900, cover, children, tujuan }: ShellProps) {
  const [phase, setPhase] = useState<'cover' | 'opening' | 'open'>(startOpen ? 'open' : 'cover');
  const [isPlaying, setIsPlaying] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [belumDibaca, setBelumDibaca] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const view = useMemo(() => getInvitationView(data), [data]);
  const mentah = data.invitationDataUser.layout;
  const susunan = useMemo(() => bacaSusunan(mentah), [mentah]);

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
    isEditor: isEditorMode,
    susunan,
    open: () => {
      setIsPlaying(true);
      setPhase('opening');
    },
  };

  return (
    <KalimatProvider value={susunan.tulisan}>
    <div className={`tema tema-${name} ${fonts} ${isEditorMode ? 'tema-frame' : ''}`} data-phase={phase} data-varian={VARIAN[data.product?.productName || '']?.kode} style={{ '--buka': startOpen ? '0s' : `${openMs * .55}ms` } as CSSProperties}>
      <GayaSusun susunan={susunan} tema={data.product?.productName || ''} />
      <div className='tema-page'>
        {phase !== 'open' && <div className='tema-cover' data-susun='cover' inert={phase === 'opening'}><Di id='cover'>{cover(ctx)}</Di><Tempelan susunan={susunan} bagian='cover' /></div>}
        {phase !== 'cover' && <div className='tema-main'><Di id='hero' luar>{children(ctx)}</Di></div>}
      </div>
      {phase === 'open' && (
        <>
          <Navigasi ctx={ctx} hanya={tujuan} belumDibaca={belumDibaca} musik={isPlaying} gantiMusik={() => setIsPlaying(!isPlaying)} />
          {(tujuan ? tujuan.includes('rsvp') : !dilepas(data, 'rsvp')) && <GuestChat invitationId={data.invitationId} isDemo={ctx.isDemo} guestName={guestName} onUnread={setBelumDibaca} />}
        </>
      )}
      <audio ref={audioRef} src={data.invitationDataUser.audioUrl || '/audio/anugerah-terindah.mp3'} preload='none' loop />
    </div>
    </KalimatProvider>
  );
}

export function GuestGreeting({ name }: { name: string }) {
  const tanda = useEl('tamu');
  if (!name) return null;
  return (
    <p className='k-guest' {...tanda}>
      <Tulis as='span' el='tamu-sapa'>Kepada Yth.</Tulis><br /><strong>{name}</strong>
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

export function Instagram({ name, el = 'ig' }: { name: string; el?: string }) {
  const tanda = useEl(el);
  if (!name) return null;
  return <a className='k-link' {...tanda} href={`https://instagram.com/${name}`} target='_blank' rel='noopener noreferrer'>@{name}</a>;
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

/** Penuhnya cincin hitung mundur per satuan */
const PENUH = [90, 24, 60, 60];

export function Countdown({ target }: { target?: string }) {
  const left = useCountdown(target);
  const tanda = useEl('hitung');
  return (
    <dl className='k-count' {...tanda}>
      {Object.entries(left).map(([label, value], i) => (
        <El as='div' el={`hitung${i}`} key={label} style={{ '--p': Math.min(100, Math.round(value / PENUH[i] * 100)) } as CSSProperties}>
          <dd><span key={value} className='k-tik'>{String(value).padStart(2, '0')}</span></dd>
          <dt>{label}</dt>
        </El>
      ))}
    </dl>
  );
}

export function Place({ event }: { event: InvitationEvent }) {
  const el = `acara-${event.eventId}`;
  return (
    <div className='k-place' data-bagian='event'>
      <El el={`${el}-lokasi`}><strong>{event.location || 'Lokasi menyusul'}</strong></El>
      {event.locationDetail && <El el={`${el}-alamat`}>{event.locationDetail}</El>}
      {event.mapsUrl && (
        <TautanTema el={`${el}-tombol`} href={event.mapsUrl} ikon={<MapPin size={16} aria-hidden='true' />}>Buka peta</TautanTema>
      )}
    </div>
  );
}

export function Photos({ photos }: { photos: string[] }) {
  const tanda = useEl('galeri');
  return (
    <ul className='k-photos' data-bagian='gallery' {...tanda}>
      {photos.map((photo, i) => (
        <El as='li' el={`foto${i}`} key={`${photo}-${i}`}><img src={photo} alt={`Foto ${i + 1}`} loading='lazy' decoding='async' /></El>
      ))}
    </ul>
  );
}

function CopyRow({ el, title, number, owner }: { el: string; title: string; number: string; owner?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(number);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };
  return (
    <El as='li' el={el} className='k-gift'>
      <div>
        <El el={`${el}-judul`}>{title}</El>
        <El el={`${el}-nomor`} className='k-number'>{number}</El>
        {owner && <El el={`${el}-pemilik`}>a.n. {owner}</El>}
      </div>
      <button type='button' className='k-button' {...useEl(`${el}-tombol`)} onClick={copy}>
        {copied ? <Check size={16} aria-hidden='true' /> : <Copy size={16} aria-hidden='true' />} {copied ? 'Tersalin' : 'Salin'}
      </button>
    </El>
  );
}

export { hasGifts } from '@/lib/invitation';

export function Gifts({ gift }: { gift: InvitationGift }) {
  const tanda = useEl('hadiah');
  const accounts = (gift.invitationGiftBank || []).flatMap((b) => b.account || []);
  const wallets = (gift.invitationGiftWallet || []).flatMap((w) => w.address || []);
  return (
    <ul className='k-gifts' data-bagian='gift' {...tanda}>
      {accounts.map((a, i) => <CopyRow key={`b${i}`} el={`hadiah${i}`} title={a.bankName} number={a.accountNumber || ''} owner={a.accountName} />)}
      {wallets.map((w, i) => <CopyRow key={`w${i}`} el={`hadiah${accounts.length + i}`} title={w.walletName} number={w.walletNumber || ''} owner={w.walletHolder} />)}
      {gift.address && <CopyRow el='hadiah99' title='Alamat kirim hadiah' number={gift.address} />}
    </ul>
  );
}

const Merek = createContext(true);
/** Undangan dari kredit berbayar tidak menampilkan nama JanjiKita */
export const MerekProvider = Merek.Provider;
/** Ruang kosongnya tetap ada karena tertutup navigasi bawah */
export function MadeBy() {
  return use(Merek) ? <p className='k-made'>Dibuat dengan <a href='/'>JanjiKita</a></p> : <div className='k-made' />;
}
