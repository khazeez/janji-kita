'use client';

import { Gochi_Hand, Patrick_Hand } from 'next/font/google';
import { eventName } from '@/lib/invitation';
import { formatEventDate, formatEventTime } from '@/lib/eventTime';
import { toCategory, type EventCategory } from '@/lib/eventCategory';
import {
  Countdown, getPeople, Gifts, GuestGreeting, hasGifts, Instagram, MadeBy, openingText, Photos, Place, OpenRsvpButton,
  ThemeShell, type ThemeContext, type ThemeProps,
} from '../kit';
import './coretan.css';

const gochi = Gochi_Hand({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const patrick = Patrick_Hand({ weight: '400', subsets: ['latin'], variable: '--f-body', preload: false });

// Satu garis per goresan, supaya bisa "digambar" berurutan
const DOODLES: Record<EventCategory, string[]> = {
  wedding: [
    'M60 88C28 66 14 48 17 31 20 15 42 12 59 36 70 13 95 13 101 31 106 49 88 69 59 89',
    'M30 38C31 29 38 25 44 28', 'M4 74Q12 66 20 72M100 78Q109 70 116 76M12 14l5 7M108 9l-4 8',
  ],
  birthday: [
    'M19 90L18 58Q58 53 101 58L102 91Q60 95 19 90', 'M18 68Q28 80 38 69T58 70 79 69 101 68',
    'M41 56L42 34M60 55L59 30M80 56L81 34', 'M42 32Q35 24 43 16 49 25 42 32M59 28Q52 20 60 11 66 21 59 28M81 32Q75 24 82 16 88 25 81 32',
  ],
  circumcision: ['M72 14C40 12 24 40 34 65 44 89 76 92 91 72 66 78 48 58 55 36 58 26 64 19 73 14', 'M88 24l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z'],
  gathering: ['M14 52Q38 28 60 12 82 30 107 53', 'M25 45L26 91Q60 94 95 90L94 44', 'M50 91L51 64Q60 60 70 64L70 91', 'M34 56h9v10h-9zM78 56h9v10h-9z'],
  corporate: ['M16 20Q60 15 104 20L103 72Q60 76 17 72Z', 'M28 60L46 44 60 53 89 30', 'M78 29L90 29 89 41', 'M60 75L60 86M42 95L60 85 79 95'],
  other: ['M22 92L45 38Q70 48 78 71Z', 'M38 56Q52 62 61 77M31 73Q38 77 42 84', 'M62 34Q64 22 56 14M72 42Q84 32 82 18M80 56Q92 50 104 56', 'M96 26l4 4M44 18l3 5M103 74l5 2'],
};

function Doodle({ category }: { category: EventCategory }) {
  return (
    <svg className='co-doodle' viewBox='0 0 120 100' aria-hidden='true'>
      {DOODLES[category].map((d, i) => <path key={d} d={d} pathLength={1} style={{ animationDelay: `${i * 0.45}s` }} />)}
    </svg>
  );
}

function Content({ ctx }: { ctx: ThemeContext }) {
  const { data, view } = ctx;
  const people = getPeople(data, view);
  const text = openingText(view);
  const first = view.events[0];
  return (
    <>
      <section className='co-hero'>
        <Doodle category={toCategory(data.eventCategory)} />
        <h1>{view.title}</h1>
        {first && <p><mark>{formatEventDate(first.startTime)}</mark></p>}
      </section>
      <section>
        <p className='co-big'>{text.salam}</p>
        <p>{text.body}</p>
      </section>
      {people.length > 0 && (
        <section className='co-people'>
          {people.map((p) => (
            <div key={p.role}>
              {p.photo && <span className='co-polaroid'><img src={p.photo} alt={p.name} loading='lazy' /></span>}
              <h2>{p.name}</h2>
              {p.parents && <p>{p.parents}</p>}
              <Instagram name={p.instagram} />
            </div>
          ))}
        </section>
      )}
      <section>
        <h2>Catat, ya!</h2>
        {view.events.map((e) => (
          <div key={e.eventId} className='co-note'>
            <h3>{eventName(e)}</h3>
            <p>{formatEventDate(e.startTime)}<br /><mark>{formatEventTime(e.startTime, e.endTime)}</mark></p>
            <Place event={e} />
          </div>
        ))}
        {first && <><p className='co-big'>Tinggal…</p><Countdown target={first.startTime} /></>}
      </section>
      {view.photos.length > 0 && <section><h2>Tempelan foto</h2><Photos photos={view.photos} /></section>}
      {hasGifts(data.invitationGift) && <section><h2>Mau kirim hadiah?</h2><Gifts gift={data.invitationGift} /></section>}
      <section><h2>Datang, kan?</h2><OpenRsvpButton /></section>
      <MadeBy />
    </>
  );
}

/** Coretan tangan: pulpen biru dan stabilo di buku tulis */
export default function Coretan(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='coretan' fonts={`${gochi.variable} ${patrick.variable}`} openMs={800}
      cover={({ data, view, guestName, open }) => (
        <div className='co-cover'>
          <Doodle category={toCategory(data.eventCategory)} />
          <h1>{view.title}</h1>
          <GuestGreeting name={guestName} />
          <button type='button' className='k-button' onClick={open}>Buka halamannya</button>
        </div>
      )}
    >
      {(ctx) => <Content ctx={ctx} />}
    </ThemeShell>
  );
}
