'use client';

import { Bodoni_Moda, Figtree } from 'next/font/google';
import { eventName } from '@/lib/invitation';
import { formatEventDate, formatEventTime } from '@/lib/eventTime';
import {
  Countdown, getPeople, Gifts, GuestGreeting, hasGifts, Instagram, MadeBy, openingText, Photos, Place, OpenRsvpButton,
  ThemeShell, type ThemeContext, type ThemeProps,
} from '../kit';
import './beludru.css';

const bodoni = Bodoni_Moda({ subsets: ['latin'], style: ['normal', 'italic'], variable: '--f-display', preload: false });
const figtree = Figtree({ subsets: ['latin'], variable: '--f-body', preload: false });

function Title({ ctx }: { ctx: ThemeContext }) {
  const { groomNickName, brideNickName } = ctx.data.invitationDataUser;
  if (!ctx.view.isWedding) return <h1>{ctx.view.title}</h1>;
  return <h1>{groomNickName} <em>&amp;</em> {brideNickName}</h1>;
}

function Content({ ctx }: { ctx: ThemeContext }) {
  const { data, view } = ctx;
  const people = getPeople(data, view);
  const text = openingText(view);
  const first = view.events[0];
  return (
    <>
      <div className='bl-valance' aria-hidden='true' />
      <section className='bl-hero'>
        <Title ctx={ctx} />
        {first && <p>{formatEventDate(first.startTime)}</p>}
      </section>
      {view.photos[0] && <img className='bl-portrait' src={view.photos[0]} alt='' />}
      <section>
        <p className='bl-salam'>{text.salam}</p>
        <p>{text.body}</p>
      </section>
      {people.length > 0 && (
        <section className='bl-people'>
          {people.map((p) => (
            <div key={p.role}>
              {p.photo && <img src={p.photo} alt={p.name} loading='lazy' />}
              <h2>{p.name}</h2>
              {p.parents && <p>{p.parents}</p>}
              <Instagram name={p.instagram} />
            </div>
          ))}
        </section>
      )}
      <section>
        <h2>Susunan acara</h2>
        {view.events.map((e) => (
          <div key={e.eventId} className='bl-act'>
            <h3>{eventName(e)}</h3>
            <p>{formatEventDate(e.startTime)}<br />{formatEventTime(e.startTime, e.endTime)}</p>
            <Place event={e} />
          </div>
        ))}
        {first && <Countdown target={first.startTime} />}
      </section>
      {view.photos.length > 1 && <section><Photos photos={view.photos.slice(1)} /></section>}
      {hasGifts(data.invitationGift) && <section><h2>Tanda kasih</h2><Gifts gift={data.invitationGift} /></section>}
      <section><h2>Kehadiran Anda</h2><OpenRsvpButton /></section>
      <MadeBy />
    </>
  );
}

/** Elegan: tirai beludru yang terbuka seperti panggung */
export default function Beludru(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='beludru' fonts={`${bodoni.variable} ${figtree.variable}`} openMs={1900}
      cover={(ctx) => (
        <>
          <div className='bl-curtain' aria-hidden='true' />
          <div className='bl-curtain bl-right' aria-hidden='true' />
          <div className='bl-valance' aria-hidden='true' />
          <div className='bl-cover'>
            <Title ctx={ctx} />
            <GuestGreeting name={ctx.guestName} />
            <button type='button' className='k-button' onClick={ctx.open}>Buka tirai</button>
          </div>
        </>
      )}
    >
      {(ctx) => <Content ctx={ctx} />}
    </ThemeShell>
  );
}
