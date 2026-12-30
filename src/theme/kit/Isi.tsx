'use client';

// Penyusun isi undangan. Tema mengatur urutan, judul, tata letak, hiasan, dan CSS kelas `s-…`.
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { CalendarPlus } from 'lucide-react';
import { eventName } from '@/lib/invitation';
import { formatEventDate, formatEventTime, hasEndTime, toWibInput } from '@/lib/eventTime';
import type { InvitationEvent, LoveMoment } from '@/types/interface';
import Gerak from './Gerak';
import {
  Countdown, getPeople, Gifts, GuestGreeting, hasGifts, Instagram, MadeBy, openingText, OpenRsvpButton, Photos, Place,
  type ThemeContext,
} from './index';
import './isi.css';

export type Part = 'open' | 'quote' | 'photo' | 'people' | 'story' | 'events' | 'calendar' | 'count' | 'gallery' | 'gift' | 'rsvp' | 'closing';

const ORDER: Part[] = ['open', 'photo', 'people', 'quote', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing'];
const TITLES: Partial<Record<Part, string>> = {
  story: 'Cerita kami', events: 'Rangkaian acara', calendar: 'Simpan tanggalnya', count: 'Menuju hari acara', gallery: 'Galeri', gift: 'Tanda kasih',
  rsvp: 'Apakah Anda akan hadir?', closing: 'Sampai jumpa',
};

export function Title({ ctx }: { ctx: ThemeContext }) {
  const { groomNickName, brideNickName } = ctx.data.invitationDataUser;
  if (!ctx.view.isWedding || !groomNickName || !brideNickName) return <h1>{ctx.view.title}</h1>;
  return <h1>{groomNickName} <em>&amp;</em> {brideNickName}</h1>;
}

/** Tulisan di halaman pembuka: nama, tamu, dan tombol buka */
export function CoverText({ ctx, button = 'Buka undangan', children }: { ctx: ThemeContext; button?: string; children?: ReactNode }) {
  return (
    <div className='s-cover'>
      {children}
      <p className='s-label'>{ctx.view.isWedding ? 'Undangan pernikahan' : 'Undangan'}</p>
      <Title ctx={ctx} />
      <GuestGreeting name={ctx.guestName} />
      <button type='button' className='k-button' onClick={ctx.open}>{button}</button>
    </div>
  );
}

const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const compact = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');

/** Kalender sebulan dengan hari acara ditandai, dan tombol untuk menyimpannya */
function Calendar({ events, title }: { events: InvitationEvent[]; title: string }) {
  const first = events[0];
  const wib = toWibInput(first.startTime);
  if (!wib) return null;
  const [year, month] = wib.split('-').map(Number);
  const marked = new Set(events.map((e) => toWibInput(e.startTime)).filter((d) => d.startsWith(wib.slice(0, 7))).map((d) => Number(d.slice(8, 10))));
  const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const end = hasEndTime(first.startTime, first.endTime) ? first.endTime : new Date(new Date(first.startTime).getTime() + 7200000).toISOString();
  const link = `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE', text: title, dates: `${compact(first.startTime)}/${compact(end)}`, location: [first.location, first.locationDetail].filter(Boolean).join(', '),
  })}`;
  return (
    <>
      <div className='s-kalender'>
        <p>{new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</p>
        <p className='sr-only'>Tanggal acara: {formatEventDate(first.startTime)}</p>
        <div aria-hidden='true'>
          {DAYS.map((d) => <b key={d}>{d}</b>)}
          {Array.from({ length }, (_, i) => (
            <span key={i} style={i === 0 ? { gridColumnStart: offset + 1 } : undefined} data-acara={marked.has(i + 1) || undefined}>{i + 1}</span>
          ))}
        </div>
      </div>
      <a className='k-button' href={link} target='_blank' rel='noopener noreferrer'><CalendarPlus size={16} aria-hidden='true' /> Simpan ke kalender</a>
    </>
  );
}

/** [kiri %, atas %, ukuran, lama detik, mulai detik]: hanya di jalur tepi, supaya tidak lewat di depan tulisan */
const SPOTS = [[3, 24, .9, 15, -3], [90, 40, 1, 17, -9], [9, 66, .7, 19, -12], [96, 74, .75, 16, -5], [84, 12, .65, 21, -15]];

/**
 * Hiasan kecil yang bergerak di tepi layar pertama. Cuma lima dan hanya `transform`, supaya HP lama tetap lancar.
 * jatuh: kelopak, salju · naik: gelembung, lentera · kelip: bintang · lintas: burung, kupu-kupu
 */
export function Taburan({ gaya = 'jatuh', children }: { gaya?: 'jatuh' | 'naik' | 'kelip' | 'lintas'; children: ReactNode }) {
  const shapes = Array.isArray(children) ? children : [children];
  return (
    <div className={`s-tabur s-tabur-${gaya}`} aria-hidden='true'>
      {SPOTS.map(([left, top, size, time, delay], i) => (
        <span key={left} style={{ '--x': `${left}%`, '--y': `${top}%`, '--u': size, '--t': `${time}s`, '--d': `${delay}s` } as CSSProperties}>
          <i>{shapes[i % shapes.length]}</i>
        </span>
      ))}
    </div>
  );
}

interface Props {
  ctx: ThemeContext;
  order?: Part[];
  titles?: Partial<Record<Part, string>>;
  /** Pengganti "Assalamu’alaikum" untuk acara yang memakai salam pembuka */
  salam?: string;
  /** Kutipan untuk pernikahan */
  quote?: { text: string; source: string };
  /** Hiasan di belakang nama pada bagian paling atas */
  hero?: ReactNode;
  /** Hiasan sebelum bagian tertentu */
  before?: Partial<Record<Part, ReactNode>>;
  /** Hiasan di dalam bagian, di belakang isinya */
  hias?: Partial<Record<Part, ReactNode>>;
  /** Panggung hiasan (`Adegan`) di atas judul dan di bawah isi sebuah bagian; menempel ke tepi bagian */
  atas?: Partial<Record<Part | 'hero', ReactNode>>;
  bawah?: Partial<Record<Part | 'hero', ReactNode>>;
  /** Tata letak bagian; pilihannya ada di isi.css */
  gaya?: {
    people?: 'hadap' | 'silang' | 'kartu' | 'seling';
    gallery?: 'rol' | 'kipas' | 'tangga' | 'rapat';
    story?: 'garis' | 'kartu' | 'nomor' | 'kelok';
    events?: 'tiket' | 'berdampingan';
  };
  /** Bunga atau hiasan (`Semat`) yang tersemat di bingkai foto */
  semat?: ReactNode;
  /** Foto utama ikut di bagian paling atas, jadi tidak perlu bagian foto sendiri */
  fotoAtas?: boolean;
  /** Cara tiap bagian muncul saat digulir; kosong kalau tema mengaturnya sendiri */
  masuk?: 'naik' | 'samping' | 'zoom' | 'lipat' | 'pudar';
}

export default function Isi({ ctx, order = ORDER, titles, salam, quote, hero, before, hias, atas, bawah, gaya = {}, semat, fotoAtas, masuk }: Props) {
  const { data, view } = ctx;
  const tepi = (part: Part | 'hero') => `s-${part}${atas?.[part] ? ' s-atap' : ''}${bawah?.[part] ? ' s-alas' : ''}`;
  const text = openingText(view);
  const people = getPeople(data, view);
  const first = view.events[0];
  const heading = { ...TITLES, ...titles };
  const story = ((data.invitationDataUser.loveStory || []) as LoveMoment[]).filter((m) => m?.title?.trim() || m?.description?.trim());

  const parts: Record<Part, ReactNode> = {
    open: (
      <>
        <p className='s-salam'>{salam && view.info.salam ? salam : text.salam}</p>
        <p>{text.body}</p>
      </>
    ),
    quote: quote && view.isWedding && <figure><blockquote>{quote.text}</blockquote><figcaption>{quote.source}</figcaption></figure>,
    photo: !fotoAtas && view.photos[0] && <div className='s-foto'><img src={view.photos[0]} alt='' />{semat}</div>,
    people: people.length > 0 && people.map((p, i) => (
      <Fragment key={p.role}>
        {i > 0 && gaya.people === 'hadap' && <b className='s-dan' aria-hidden='true'>&amp;</b>}
        <div className='s-person'>
          <div className='s-foto'>
            {p.photo
              ? <img src={p.photo} alt={p.name} loading='lazy' />
              : <span className='s-inisial' aria-hidden='true'>{p.name.trim().charAt(0).toUpperCase()}</span>}
            {semat}
          </div>
          <p className='s-role'>{p.role}</p>
          <h3>{p.name}</h3>
          {p.parents && <p>{p.parents}</p>}
          <Instagram name={p.instagram} />
        </div>
      </Fragment>
    )),
    story: story.length > 0 && (
      <ol data-bagian='story'>
        {story.map((m, i) => (
          <li key={m.id || i}>
            {m.date && <p className='s-kapan'>{m.date}</p>}
            {m.title && <h3>{m.title}</h3>}
            {m.description && <p>{m.description}</p>}
          </li>
        ))}
      </ol>
    ),
    events: view.events.length > 0 && view.events.map((e) => (
      <div key={e.eventId} className='s-event'>
        <h3>{eventName(e)}</h3>
        <p className='s-date'>{formatEventDate(e.startTime)}</p>
        <p>{formatEventTime(e.startTime, e.endTime)}</p>
        <Place event={e} />
      </div>
    )),
    calendar: first && <Calendar events={view.events} title={view.title} />,
    count: first && <Countdown target={first.startTime} />,
    gallery: view.photos.length > 1 && <Photos photos={view.photos.slice(1)} />,
    gift: hasGifts(data.invitationGift) && <Gifts gift={data.invitationGift} />,
    rsvp: <OpenRsvpButton />,
    closing: (
      <>
        <p>{view.isWedding ? 'Terima kasih sudah membaca sampai sini. Kehadiran dan doa Anda berarti banyak bagi kami.' : 'Terima kasih sudah membaca sampai sini. Kami tunggu di acaranya.'}</p>
        <p className='s-nama'>{view.title}</p>
      </>
    ),
  };

  return (
    <Gerak masuk={masuk}>
      <section className={tepi('hero')}>
        {hero}
        {atas?.hero}
        <div className='s-hero-text'>
          <Title ctx={ctx} />
          {first && <p>{formatEventDate(first.startTime)}</p>}
          {fotoAtas && view.photos[0] && <div className='s-foto'><img src={view.photos[0]} alt='' />{semat}</div>}
        </div>
        {bawah?.hero}
      </section>
      {order.map((part) => parts[part] && (
        <Fragment key={part}>
          {before?.[part]}
          <section className={tepi(part)} data-gaya={(gaya as Partial<Record<Part, string>>)[part]}>
            {hias?.[part] && <div className='s-hias' aria-hidden='true'>{hias[part]}</div>}
            {atas?.[part]}
            {heading[part] && <h2>{heading[part]}</h2>}
            {parts[part]}
            {bawah?.[part]}
          </section>
        </Fragment>
      ))}
      <MadeBy />
    </Gerak>
  );
}
