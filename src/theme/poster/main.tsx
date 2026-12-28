'use client';

import { Anton, Archivo } from 'next/font/google';
import { eventName } from '@/lib/invitation';
import { formatEventDate, formatEventTime } from '@/lib/eventTime';
import {
  Countdown, dateParts, getPeople, Gifts, GuestGreeting, hasGifts, Instagram, MadeBy, openingText, Photos, Place, OpenRsvpButton,
  ThemeShell, type ThemeContext, type ThemeProps,
} from '../kit';
import './poster.css';

const anton = Anton({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const archivo = Archivo({ subsets: ['latin'], variable: '--f-body', preload: false });

function BigDate({ iso }: { iso?: string }) {
  const date = dateParts(iso);
  if (!date) return null;
  return (
    <p className='po-date'>
      <span className='sr-only'>{date.day} {date.month} {date.year}</span>
      <span aria-hidden='true'>{date.dayPadded}</span>
      <span aria-hidden='true'>{date.monthNumber}</span>
    </p>
  );
}

function Content({ ctx }: { ctx: ThemeContext }) {
  const { data, view } = ctx;
  const people = getPeople(data, view);
  const first = view.events[0];
  return (
    <>
      <section className='po-hero'>
        <BigDate iso={first?.startTime} />
        <h1>{view.title}</h1>
        {first && <p>{formatEventDate(first.startTime)}<br />{first.location}</p>}
      </section>
      {view.photos[0] && <img className='po-photo' src={view.photos[0]} alt='' />}
      <section className='po-black'><p className='po-lead'>{openingText(view).body}</p></section>
      {people.length > 0 && (
        <section className='po-people'>
          {people.map((p) => (
            <div key={p.role}>
              {p.photo && <img src={p.photo} alt={p.name} loading='lazy' />}
              <p>{p.role}</p>
              <h2>{p.name}</h2>
              {p.parents && <p>{p.parents}</p>}
              <Instagram name={p.instagram} />
            </div>
          ))}
        </section>
      )}
      <section className='po-white'>
        {view.events.map((e) => (
          <div key={e.eventId} className='po-event'>
            <h2>{eventName(e)}</h2>
            <p>{formatEventDate(e.startTime)}</p>
            <p>{formatEventTime(e.startTime, e.endTime)}</p>
            <Place event={e} />
          </div>
        ))}
      </section>
      {first && <section className='po-black'><h2>Hitung mundur</h2><Countdown target={first.startTime} /></section>}
      {view.photos.length > 1 && <Photos photos={view.photos.slice(1)} />}
      {hasGifts(data.invitationGift) && <section><h2>Kirim hadiah</h2><Gifts gift={data.invitationGift} /></section>}
      <section className='po-white'><h2>Anda datang?</h2><OpenRsvpButton /></section>
      <MadeBy />
    </>
  );
}

/** Tegas: kuning-hitam dengan tanggal sebesar poster konser */
export default function Poster(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='poster' fonts={`${anton.variable} ${archivo.variable}`} openMs={700}
      cover={({ view, guestName, open }) => (
        <div className='po-cover'>
          <BigDate iso={view.events[0]?.startTime} />
          <h1>{view.title}</h1>
          <div>
            <GuestGreeting name={guestName} />
            <button type='button' className='k-button' onClick={open}>Buka undangan</button>
          </div>
        </div>
      )}
    >
      {(ctx) => <Content ctx={ctx} />}
    </ThemeShell>
  );
}
