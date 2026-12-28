'use client';

import { Plus_Jakarta_Sans } from 'next/font/google';
import { eventName } from '@/lib/invitation';
import { formatEventTime } from '@/lib/eventTime';
import {
  Countdown, dateParts, getPeople, Gifts, GuestGreeting, hasGifts, Instagram, MadeBy, openingText, Photos, Place, OpenRsvpButton,
  ThemeShell, type ThemeContext, type ThemeProps,
} from '../kit';
import './aurora.css';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--f-body', preload: false });

function Sky({ photo }: { photo?: string }) {
  return (
    <div className='au-sky' aria-hidden='true'>
      {photo ? <img src={photo} alt='' /> : <><i /><i /><i /></>}
    </div>
  );
}

function Content({ ctx }: { ctx: ThemeContext }) {
  const { data, view } = ctx;
  const first = view.events[0];
  const date = dateParts(first?.startTime);
  const people = getPeople(data, view);
  const text = openingText(view);
  return (
    <>
      <Sky photo={view.photos[0]} />
      <div className='au-stack'>
        <header className='au-glass au-hero'>
          <h1>{view.title}</h1>
          <p>{text.salam} {text.body}</p>
        </header>
        {date && (
          <div className='au-bento'>
            <div className='au-glass au-date'>
              <span>{date.weekday}</span>
              <strong>{date.day}</strong>
              <span>{date.month} {date.year}</span>
            </div>
            <div className='au-glass au-timer'>
              <h2>Menuju acara</h2>
              <Countdown target={first.startTime} />
            </div>
          </div>
        )}
        {people.map((p) => (
          <div key={p.role} className='au-glass au-person'>
            {p.photo && <img src={p.photo} alt={p.name} loading='lazy' />}
            <div>
              <span>{p.role}</span>
              <h2>{p.name}</h2>
              {p.parents && <p>{p.parents}</p>}
              <Instagram name={p.instagram} />
            </div>
          </div>
        ))}
        {view.events.map((e) => (
          <div key={e.eventId} className='au-glass'>
            <h2>{eventName(e)}</h2>
            <p className='au-time'>{formatEventTime(e.startTime, e.endTime)}</p>
            <Place event={e} />
          </div>
        ))}
        {view.photos.length > 0 && <Photos photos={view.photos} />}
        {hasGifts(data.invitationGift) && (
          <div className='au-glass'><h2>Kirim hadiah</h2><Gifts gift={data.invitationGift} /></div>
        )}
        <div className='au-glass'><h2>Apakah Anda akan hadir?</h2><OpenRsvpButton /></div>
        <MadeBy />
      </div>
    </>
  );
}

/** Kaca modern: kartu tembus pandang di atas warna yang bergerak pelan */
export default function Aurora(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='aurora' fonts={jakarta.variable}
      cover={({ view, guestName, open }) => (
        <>
          <Sky photo={view.photos[0]} />
          <div className='au-cover'>
            <div className='au-glass'>
              <p>Undangan</p>
              <h1>{view.title}</h1>
              <GuestGreeting name={guestName} />
              <button type='button' className='k-button' onClick={open}>Buka undangan</button>
            </div>
          </div>
        </>
      )}
    >
      {(ctx) => <Content ctx={ctx} />}
    </ThemeShell>
  );
}
