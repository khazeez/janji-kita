'use client';

import type { CSSProperties } from 'react';
import { Baloo_2, Chango } from 'next/font/google';
import { formatEventTime } from '@/lib/eventTime';
import { eventName } from '@/lib/invitation';
import { Tulis, El, TombolTema, Hias, dateParts, GuestGreeting, ThemeShell, type ThemeContext, type ThemeProps } from '../kit';
import Isi, { Title } from '../kit/Isi';
import { Ayam, Bebek, Kaki, Lele, Meja } from './gambar';
import './pecel-lele.css';

const chango = Chango({ weight: '400', subsets: ['latin'], variable: '--f-display', preload: false });
const baloo = Baloo_2({ weight: ['500', '700'], subsets: ['latin'], variable: '--f-body', preload: false });

/** Lampu bohlam di bibir tenda */
const Lampu = () => <Hias el='lampu' className='pl-lampu'><i /><i /><i /><i /><i /></Hias>;
const Atap = () => <Hias el='atap' className='pl-atap' />;

/** Nama acara ditulis seperti daftar menu */
const Sedia = ({ ctx }: { ctx: ThemeContext }) => {
  const names = [...new Set(ctx.view.events.map((e) => eventName(e)))].slice(0, 3);
  return names.length > 0 && <El el='menu' className='pl-sedia'>{names.map((name) => <span key={name}>{name}</span>)}</El>;
};

function Spanduk({ ctx }: { ctx: ThemeContext }) {
  const date = dateParts(ctx.view.events[0]?.startTime);
  const { groomNickName, brideNickName } = ctx.data.invitationDataUser;
  // Huruf sebesar mungkin, tapi kata terpanjang tetap muat satu baris
  const longest = Math.max(4, ...(ctx.view.isWedding && groomNickName && brideNickName ? `${groomNickName} ${brideNickName}` : ctx.view.title).split(/\s+/).map((word) => word.length));
  return (
    <div data-latar='true' className='pl-spanduk' style={{ '--huruf': `${Math.round(380 / longest)}px` } as CSSProperties}>
      <Tulis el='kepala' className='pl-kepala'>{ctx.view.isWedding ? 'Warung cinta' : 'Undangan'}</Tulis>
      <Lele className='pl-lele' />
      <Title ctx={ctx} />
      <div className='pl-jejer'>
        <Ayam />
        <div>
          <Sedia ctx={ctx} />
          {date && <El el='tanggal' className='pl-tanggal'>{date.weekday}, <span>{date.day} {date.month} {date.year}</span></El>}
        </div>
        <Bebek />
      </div>
    </div>
  );
}

const Pita = ({ children }: { children: string }) => (
  <Hias el='pita' className='pl-pita' data-hiasan><Ayam /><Tulis el='h-pita_teks'>{children}</Tulis><Bebek /></Hias>
);

/** Warung tenda pinggir jalan: spanduk lukis tangan yang terangkat saat undangan dibuka */
export default function PecelLele(props: ThemeProps) {
  return (
    <ThemeShell
      {...props} name='pecel-lele' fonts={`${chango.variable} ${baloo.variable}`} openMs={2100}
      cover={(ctx) => (
        <div className='pl-tenda' data-latar='true'>
          <div className='pl-dalam' data-latar='true'>
            <Tulis el='sapaan'>Silakan duduk!</Tulis>
            <Hias el='asap' className='pl-asap'><i /><i /><i /></Hias>
            <Meja />
          </div>
          <div className='pl-kain'>
            <Spanduk ctx={ctx} />
            <div className='pl-bawah'>
              <Kaki />
              <div className='pl-ajak'>
                <GuestGreeting name={ctx.guestName} />
                <TombolTema onClick={ctx.open}>Masuk, duduk dulu</TombolTema>
              </div>
            </div>
          </div>
          <Atap /><Lampu />
        </div>
      )}
    >
      {(ctx) => {
        const first = ctx.view.events[0];
        return (
          <Isi
            ctx={ctx} order={['open', 'photo', 'people', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing']}
            judul='cap' gaya={{ story: 'nomor', gallery: 'rapat', events: 'tumpuk', calendar: 'sobek' }}
            hero={<><Atap /><Lampu /><Spanduk ctx={ctx} /></>}
            before={{
              people: ctx.view.isWedding ? <Pita>Menu utama</Pita> : undefined,
              events: <Pita>Catat jam bukanya</Pita>,
              rsvp: <Pita>Jangan sampai kehabisan</Pita>,
            }}
            titles={{
              events: first ? `Buka ${formatEventTime(first.startTime, '').replace(' – selesai', '')}` : 'Jam buka',
              story: 'Resep turun-temurun', calendar: 'Lingkari tanggalnya', closing: 'Matur suwun!', count: 'Sebentar lagi buka', gallery: 'Dinding foto', gift: 'Titip kado di kasir', rsvp: 'Makan di sini, kan?',
            }}
          />
        );
      }}
    </ThemeShell>
  );
}
