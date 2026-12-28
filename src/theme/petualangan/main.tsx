'use client';

import { useState } from 'react';
import { Pixelify_Sans, Space_Mono } from 'next/font/google';
import { eventName } from '@/lib/invitation';
import { formatEventDate, formatEventTime } from '@/lib/eventTime';
import {
  Countdown, getPeople, Gifts, GuestGreeting, hasGifts, Instagram, MadeBy, openingText, Photos, Place, OpenRsvpButton,
  ThemeShell, type ThemeContext, type ThemeProps,
} from '../kit';
import MiniGame from './MiniGame';
import './petualangan.css';

const pixel = Pixelify_Sans({ subsets: ['latin'], variable: '--f-display', preload: false });
const mono = Space_Mono({ weight: ['400', '700'], subsets: ['latin'], variable: '--f-body', preload: false });

function Cover({ ctx }: { ctx: ThemeContext }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className='pe-cover'>
      <h1>{ctx.view.title}</h1>
      {playing ? <MiniGame onWin={ctx.open} /> : (
        <>
          <GuestGreeting name={ctx.guestName} />
          <p>Kumpulkan 5 bintang untuk membuka undangan ini.</p>
          <button type='button' className='k-button' onClick={() => setPlaying(true)}>Mulai main</button>
        </>
      )}
      <button type='button' className='pe-skip' onClick={ctx.open}>Langsung lihat undangan</button>
      <div className='pe-ground' aria-hidden='true' />
    </div>
  );
}

function Content({ ctx }: { ctx: ThemeContext }) {
  const { data, view } = ctx;
  const people = getPeople(data, view);
  const first = view.events[0];
  return (
    <>
      <section className='pe-hero'>
        <h1>{view.title}</h1>
        {first && <p>{formatEventDate(first.startTime)}</p>}
        <div className='pe-ground' aria-hidden='true' />
      </section>
      <section><div className='pe-box pe-talk'><p>{openingText(view).salam}</p><p>{openingText(view).body}</p></div></section>
      {people.length > 0 && (
        <section>
          <h2>Pemain utama</h2>
          {people.map((p) => (
            <div key={p.role} className='pe-box pe-person'>
              {p.photo && <img src={p.photo} alt={p.name} loading='lazy' />}
              <div>
                <h3>{p.name}</h3>
                <p>{p.role}</p>
                {p.parents && <p>{p.parents}</p>}
                <Instagram name={p.instagram} />
              </div>
            </div>
          ))}
        </section>
      )}
      <section>
        <h2>Misi: datang tepat waktu</h2>
        {view.events.map((e) => (
          <div key={e.eventId} className='pe-box'>
            <h3>{eventName(e)}</h3>
            <p>{formatEventDate(e.startTime)}<br />{formatEventTime(e.startTime, e.endTime)}</p>
            <Place event={e} />
          </div>
        ))}
      </section>
      {first && <section><h2>Waktu tersisa</h2><Countdown target={first.startTime} /></section>}
      {view.photos.length > 0 && <section><h2>Album</h2><Photos photos={view.photos} /></section>}
      {hasGifts(data.invitationGift) && <section><h2>Peti hadiah</h2><Gifts gift={data.invitationGift} /></section>}
      <section><h2>Ikut main?</h2><div className='pe-box'><OpenRsvpButton /></div></section>
      <MadeBy />
    </>
  );
}

/** Permainan piksel sederhana. Selalu ada jalan pintas untuk tamu yang tidak ingin main. */
export default function Petualangan(props: ThemeProps) {
  return (
    <ThemeShell {...props} name='petualangan' fonts={`${pixel.variable} ${mono.variable}`} openMs={600} cover={(ctx) => <Cover ctx={ctx} />}>
      {(ctx) => <Content ctx={ctx} />}
    </ThemeShell>
  );
}
