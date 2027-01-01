'use client';

// Penyusun isi undangan. Tema mengatur urutan, judul, tata letak, hiasan, dan CSS kelas `s-…`.
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { CalendarPlus } from 'lucide-react';
import { eventName } from '@/lib/invitation';
import { formatEventDate, formatEventTime, hasEndTime, toWibInput } from '@/lib/eventTime';
import { acaraDi, urutkan, type Bagian, type Part } from '@/lib/susunan';
import type { InvitationEvent, LoveMoment } from '@/types/interface';
import { VARIAN } from '../varian';
import Gerak from './Gerak';
import {
  Countdown, dateParts, getPeople, Gifts, GuestGreeting, hasGifts, Instagram, MadeBy, openingText, OpenRsvpButton, Photos, Place,
  type ThemeContext,
} from './index';
import { Di, El, Hias, TautanTema, TombolTema, Tulis, useEl, NomorProvider } from './Elemen';
import { useSusun } from './susun';
import Tempelan from './Tempelan';
import './isi.css';
import './tata.css';
import './gerak.css';

export type { Part };

const ORDER: Part[] = ['open', 'photo', 'people', 'quote', 'story', 'events', 'calendar', 'count', 'gallery', 'gift', 'rsvp', 'closing'];
const TITLES: Partial<Record<Part, string>> = {
  story: 'Cerita kami', events: 'Rangkaian acara', calendar: 'Simpan tanggalnya', count: 'Menuju hari acara', gallery: 'Galeri', gift: 'Tanda kasih',
  rsvp: 'Apakah Anda akan hadir?', closing: 'Sampai jumpa',
};

/** Bagian tambahan memakai gaya bagian tema yang mirip */
const KELAS: Partial<Record<Bagian['jenis'], string>> = { foto: 'photo', galeri: 'gallery' };

export function Title({ ctx }: { ctx: ThemeContext }) {
  const { groomNickName, brideNickName } = ctx.data.invitationDataUser;
  const tanda = useEl('nama');
  if (!ctx.view.isWedding || !groomNickName || !brideNickName) return <h1 {...tanda}>{ctx.view.title}</h1>;
  return <h1 {...tanda}>{groomNickName} <em>&amp;</em> {brideNickName}</h1>;
}

/** Tulisan di halaman pembuka: nama, tamu, dan tombol buka */
export function CoverText({ ctx, button = 'Buka undangan', children }: { ctx: ThemeContext; button?: string; children?: ReactNode }) {
  return (
    <div className='s-cover'>
      {children}
      <Tulis className='s-label' el='label'>{ctx.view.isWedding ? 'Undangan pernikahan' : 'Undangan'}</Tulis>
      <Title ctx={ctx} />
      <GuestGreeting name={ctx.guestName} />
      <TombolTema onClick={ctx.open}>{button}</TombolTema>
    </div>
  );
}

const DAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const compact = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');

/** Kalender sebulan dengan hari acara ditandai, dan tombol untuk menyimpannya. `data-jauh`: bukan di minggu acaranya. */
function Calendar({ events, title }: { events: InvitationEvent[]; title: string }) {
  const first = events[0];
  const wib = toWibInput(first.startTime);
  if (!wib) return null;
  const [year, month] = wib.split('-').map(Number);
  const marked = new Set(events.map((e) => toWibInput(e.startTime)).filter((d) => d.startsWith(wib.slice(0, 7))).map((d) => Number(d.slice(8, 10))));
  const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const hari = Number(wib.slice(8, 10));
  const minggu = (d: number) => Math.floor((d + offset - 1) / 7);
  const end = hasEndTime(first.startTime, first.endTime) ? first.endTime : new Date(new Date(first.startTime).getTime() + 7200000).toISOString();
  const link = `https://calendar.google.com/calendar/render?${new URLSearchParams({
    action: 'TEMPLATE', text: title, dates: `${compact(first.startTime)}/${compact(end)}`, location: [first.location, first.locationDetail].filter(Boolean).join(', '),
  })}`;
  return (
    <>
      <El as='div' el='kalender' className='s-kalender'>
        <p>{new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</p>
        <p className='sr-only'>Tanggal acara: {formatEventDate(first.startTime)}</p>
        <p className='s-besar' aria-hidden='true'><b>{hari}</b><i>{dateParts(first.startTime)?.weekday}</i></p>
        <div aria-hidden='true'>
          {DAYS.map((d) => <b key={d}>{d}</b>)}
          {Array.from({ length }, (_, i) => (
            <span key={i} style={i === 0 ? { gridColumnStart: offset + 1 } : undefined} data-acara={marked.has(i + 1) || undefined} data-jauh={minggu(i + 1) !== minggu(hari) || undefined}>{i + 1}</span>
          ))}
        </div>
      </El>
      <TautanTema href={link} ikon={<CalendarPlus size={16} aria-hidden='true' />}>Simpan ke kalender</TautanTema>
    </>
  );
}

/** Tanggal atau jam berukuran besar di samping acaranya */
function Angka({ iso, gaya, el }: { iso: string; gaya?: string; el: string }) {
  const t = dateParts(iso);
  if (!t || (gaya !== 'angka' && gaya !== 'jam')) return null;
  return (
    <El el={el} className='s-tgl' aria-hidden='true'>
      {gaya === 'angka' ? <><i>{t.weekday}</i><b>{t.dayPadded}</b><i>{t.month}</i></> : <><b>{formatEventTime(iso, '').match(/[\d.:]+/)?.[0]}</b><i>WIB</i></>}
    </El>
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
    <Hias el='taburan' className={`s-tabur s-tabur-${gaya}`}>
      {SPOTS.map(([left, top, size, time, delay], i) => (
        <span key={left} style={{ '--x': `${left}%`, '--y': `${top}%`, '--u': size, '--t': `${time}s`, '--d': `${delay}s` } as CSSProperties}>
          <i>{shapes[i % shapes.length]}</i>
        </span>
      ))}
    </Hias>
  );
}

/** Yang boleh berbeda antara sebuah tema dan variannya */
export interface AturanIsi {
  order?: Part[];
  /** Tata letak bagian; pilihannya ada di isi.css dan tata.css */
  gaya?: {
    photo?: 'penuh';
    people?: 'hadap' | 'silang' | 'kartu' | 'seling' | 'penuh';
    gallery?: 'rol' | 'kipas' | 'tangga' | 'rapat' | 'sampul' | 'film' | 'tumpuk';
    story?: 'garis' | 'kartu' | 'nomor' | 'kelok' | 'tumpuk';
    events?: 'tiket' | 'berdampingan' | 'angka' | 'jam' | 'tumpuk';
    calendar?: 'pekan' | 'sobek';
    count?: 'besar' | 'kotak' | 'lingkar';
  };
  /** Cara isi bagian muncul saat digulir; kosong kalau tema mengaturnya sendiri */
  masuk?: 'naik' | 'samping' | 'zoom' | 'lipat' | 'pudar' | 'jatuh' | 'putar' | 'buka' | 'balik';
  /** Cara nama dan judul bagian muncul */
  judul?: 'sapu' | 'naik' | 'rapat' | 'ketik' | 'cap';
}

interface Props extends AturanIsi {
  ctx: ThemeContext;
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
  /** Bunga atau hiasan (`Semat`) yang tersemat di bingkai foto */
  semat?: ReactNode;
  /** Foto utama ikut di bagian paling atas, jadi tidak perlu bagian foto sendiri */
  fotoAtas?: boolean;
}

export default function Isi({ ctx, titles, salam, quote, hero, before, hias, atas, bawah, semat, fotoAtas, ...bawaan }: Props) {
  const varian = VARIAN[ctx.data.product?.productName || ''];
  const { order = ORDER, masuk, judul: caraJudul } = { ...bawaan, ...varian };
  const gaya: NonNullable<AturanIsi['gaya']> = { ...bawaan.gaya, ...varian?.gaya };
  const { data, view } = ctx;
  const tepi = (part: Part | 'hero') => `s-${part}${atas?.[part] ? ' s-atap' : ''}${bawah?.[part] ? ' s-alas' : ''}`;
  const { susunan } = ctx;
  const semua = urutkan(order, susunan.bagian);
  const berhias = (id: string) => (susunan.tempelan.some((t) => t.bagian === id) ? ' u-berhias' : '');
  useSusun(order);
  const text = openingText(view);
  const people = getPeople(data, view);
  const first = view.events[0];
  const heading = { ...TITLES, ...titles };
  const story = ((data.invitationDataUser.loveStory || []) as LoveMoment[]).filter((m) => m?.title?.trim() || m?.description?.trim());

  const parts: Record<Part, ReactNode> = {
    open: (
      <>
        <Tulis className='s-salam' el='salam'>{salam && view.info.salam ? salam : text.salam}</Tulis>
        <Tulis el='isi'>{text.body}</Tulis>
      </>
    ),
    quote: quote && view.isWedding && <figure data-geser='kutipan'><Tulis as='blockquote' el='kutipan-isi'>{quote.text}</Tulis><Tulis as='figcaption' el='kutipan-asal'>{quote.source}</Tulis></figure>,
    photo: !fotoAtas && view.photos[0] && <div className='s-foto' data-geser='foto'><img src={view.photos[0]} alt='' />{semat}</div>,
    people: people.length > 0 && people.map((p, i) => (
      <Fragment key={p.role}>
        {i > 0 && gaya.people === 'hadap' && <Tulis as='b' el='dan' className='s-dan' aria-hidden='true'>&amp;</Tulis>}
        <div className='s-person' data-geser={`orang${i}`}>
          <div className='s-foto' data-geser={`foto${i}`}>
            {p.photo
              ? <img src={p.photo} alt={p.name} loading='lazy' />
              : <span className='s-inisial' aria-hidden='true'>{p.name.trim().charAt(0).toUpperCase()}</span>}
            <NomorProvider value={`_${i}`}>{semat}</NomorProvider>
          </div>
          <Tulis className='s-role' el={`peran${i}`}>{p.role}</Tulis>
          <h3 data-geser={`nama${i}`}>{p.name}</h3>
          {p.parents && <El el={`ortu${i}`}>{p.parents}</El>}
          <Instagram name={p.instagram} el={`ig${i}`} />
        </div>
      </Fragment>
    )),
    story: story.length > 0 && (
      <ol data-bagian='story' data-geser='cerita'>
        {story.map((m, i) => (
          <li key={m.id || i} data-geser={`momen${i}`}>
            {m.date && <El el={`momen${i}-kapan`} className='s-kapan'>{m.date}</El>}
            {m.title && <El as='h3' el={`momen${i}-judul`}>{m.title}</El>}
            {m.description && <El el={`momen${i}-isi`}>{m.description}</El>}
          </li>
        ))}
      </ol>
    ),
    events: false, // dirangkai per bagian di bawah, karena acaranya bisa dibagi
    calendar: first && <Calendar events={view.events} title={view.title} />,
    count: first && <Countdown target={first.startTime} />,
    gallery: view.photos.length > 1 && <Photos photos={view.photos.slice(1)} />,
    gift: hasGifts(data.invitationGift) && <Gifts gift={data.invitationGift} />,
    rsvp: <OpenRsvpButton />,
    closing: (
      <>
        <Tulis el='isi'>{view.isWedding ? 'Terima kasih sudah membaca sampai sini. Kehadiran dan doa Anda berarti banyak bagi kami.' : 'Terima kasih sudah membaca sampai sini. Kami tunggu di acaranya.'}</Tulis>
        <p className='s-nama' data-geser='nama'>{view.title}</p>
      </>
    ),
  };

  const isiBagian = (b: Bagian): { isi: ReactNode; judul?: string } | null => {
    const kosong = (pesan: string) => (ctx.isEditor ? { isi: <p className='s-kosong'>{pesan}</p> } : null);
    const foto = b.foto || [];
    switch (b.jenis) {
      case 'events': {
        const acara = acaraDi(b, semua, view.events);
        if (!acara.length) return null;
        // Satu acara saja di bagian yang dipisah: namanya naik jadi judul bagian
        const sendiri = acara.length === 1 && semua.some((s) => s.acara);
        return {
          judul: sendiri ? eventName(acara[0]) : heading.events,
          isi: acara.map((e) => (
            <div key={e.eventId} className='s-event' data-geser={`acara-${e.eventId}`}>
              <Angka iso={e.startTime} gaya={gaya.events} el={`acara-${e.eventId}-angka`} />
              {!sendiri && <El as='h3' el={`acara-${e.eventId}-nama`}>{eventName(e)}</El>}
              <El el={`acara-${e.eventId}-tanggal`} className='s-date'>{formatEventDate(e.startTime)}</El>
              <El el={`acara-${e.eventId}-jam`} className='s-jam'>{formatEventTime(e.startTime, e.endTime)}</El>
              <Place event={e} />
            </div>
          )),
        };
      }
      case 'teks':
        return b.teks ? { isi: <p className='s-teks-isi' data-geser='isi' data-tulis=''>{b.teks}</p> } : b.judul ? { isi: <></> } : kosong('Teksnya masih kosong. Tulis lewat panel Bagian.');
      case 'foto':
        return foto[0] ? { isi: <div className='s-foto' data-geser='foto'><img src={foto[0]} alt='' loading='lazy' /></div> } : kosong('Pilih fotonya lewat panel Bagian.');
      case 'galeri':
        return foto.length ? { isi: <Photos photos={foto} /> } : kosong('Tambahkan fotonya lewat panel Bagian.');
      default:
        return parts[b.jenis] ? { isi: parts[b.jenis], judul: heading[b.jenis] } : null;
    }
  };

  return (
    <Gerak masuk={masuk} judul={caraJudul}>
      <section className={`${tepi('hero')}${berhias('hero')}`} data-susun='hero'>
        <Tempelan susunan={susunan} bagian='hero' />
        <Di id='hero'>
        {hero}
        {atas?.hero}
        <div className='s-hero-text'>
          <Title ctx={ctx} />
          {first && <p data-geser='tanggal'>{formatEventDate(first.startTime)}</p>}
          {fotoAtas && view.photos[0] && <div className='s-foto' data-geser='foto'><img src={view.photos[0]} alt='' />{semat}</div>}
        </div>
        {bawah?.hero}
        </Di>
      </section>
      {semua.map((b) => {
        const isi = !b.sembunyi && isiBagian(b);
        if (!isi) return null;
        // Hiasan bawaan tema hanya ada di bagian aslinya, tidak diulang di bagian tambahan
        const part = b.id === b.jenis ? (b.jenis as Part) : undefined;
        const judul = b.judul || isi.judul;
        return (
          <Fragment key={b.id}>
            {part && before?.[part] && <Di id={part} luar>{before[part]}</Di>}
            <section className={`${part ? tepi(part) : `s-${KELAS[b.jenis] || b.jenis}`}${berhias(b.id)}`} data-gaya={(gaya as Partial<Record<string, string>>)[KELAS[b.jenis] || b.jenis]} data-susun={b.id}>
              <Tempelan susunan={susunan} bagian={b.id} />
              <Di id={b.id}>
              {part && hias?.[part] && <div className='s-hias' aria-hidden='true'>{hias[part]}</div>}
              {part && atas?.[part]}
              {judul && <h2 data-geser='judul' data-tulis=''>{judul}</h2>}
              {isi.isi}
              {part && bawah?.[part]}
              </Di>
            </section>
          </Fragment>
        );
      })}
      <MadeBy />
    </Gerak>
  );
}
