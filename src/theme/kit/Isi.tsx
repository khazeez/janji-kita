'use client';

// Penyusun isi undangan untuk tema yang hanya berbeda gaya. Tema mengatur urutan, judul, hiasan, dan CSS kelas `s-…`.
import { Fragment, type ReactNode } from 'react';
import { eventName } from '@/lib/invitation';
import { formatEventDate, formatEventTime } from '@/lib/eventTime';
import {
  Countdown, getPeople, Gifts, GuestGreeting, hasGifts, Instagram, MadeBy, openingText, OpenRsvpButton, Photos, Place,
  type ThemeContext,
} from './index';
import './isi.css';

export type Part = 'open' | 'photo' | 'people' | 'events' | 'count' | 'gallery' | 'gift' | 'rsvp';

const ORDER: Part[] = ['open', 'photo', 'people', 'events', 'count', 'gallery', 'gift', 'rsvp'];
const TITLES: Partial<Record<Part, string>> = {
  events: 'Rangkaian acara', count: 'Menuju hari acara', gallery: 'Galeri', gift: 'Tanda kasih', rsvp: 'Apakah Anda akan hadir?',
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

interface Props {
  ctx: ThemeContext;
  order?: Part[];
  titles?: Partial<Record<Part, string>>;
  /** Pengganti "Assalamu’alaikum" untuk acara yang memakai salam pembuka */
  salam?: string;
  /** Hiasan di belakang nama pada bagian paling atas */
  hero?: ReactNode;
  /** Hiasan sebelum bagian tertentu */
  before?: Partial<Record<Part, ReactNode>>;
}

export default function Isi({ ctx, order = ORDER, titles, salam, hero, before }: Props) {
  const { data, view } = ctx;
  const text = openingText(view);
  const people = getPeople(data, view);
  const first = view.events[0];
  const heading = { ...TITLES, ...titles };

  const parts: Record<Part, ReactNode> = {
    open: (
      <>
        <p className='s-salam'>{salam && view.info.salam ? salam : text.salam}</p>
        <p>{text.body}</p>
      </>
    ),
    photo: view.photos[0] && <img src={view.photos[0]} alt='' />,
    people: people.length > 0 && people.map((p) => (
      <div key={p.role} className='s-person'>
        {p.photo && <img src={p.photo} alt={p.name} loading='lazy' />}
        <p className='s-role'>{p.role}</p>
        <h3>{p.name}</h3>
        {p.parents && <p>{p.parents}</p>}
        <Instagram name={p.instagram} />
      </div>
    )),
    events: view.events.length > 0 && view.events.map((e) => (
      <div key={e.eventId} className='s-event'>
        <h3>{eventName(e)}</h3>
        <p className='s-date'>{formatEventDate(e.startTime)}</p>
        <p>{formatEventTime(e.startTime, e.endTime)}</p>
        <Place event={e} />
      </div>
    )),
    count: first && <Countdown target={first.startTime} />,
    gallery: view.photos.length > 1 && <Photos photos={view.photos.slice(1)} />,
    gift: hasGifts(data.invitationGift) && <Gifts gift={data.invitationGift} />,
    rsvp: <OpenRsvpButton />,
  };

  return (
    <>
      <section className='s-hero'>
        {hero}
        <div className='s-hero-text'>
          <Title ctx={ctx} />
          {first && <p>{formatEventDate(first.startTime)}</p>}
        </div>
      </section>
      {order.map((part) => parts[part] && (
        <Fragment key={part}>
          {before?.[part]}
          <section className={`s-${part}`}>
            {heading[part] && <h2>{heading[part]}</h2>}
            {parts[part]}
          </section>
        </Fragment>
      ))}
      <MadeBy />
    </>
  );
}
