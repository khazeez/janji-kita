'use client';

import type { CSSProperties, ReactNode } from 'react';
import { CalendarPlus } from 'lucide-react';
import type { ElFungsi } from '@/lib/dokumen';
import { eventName, type InvitationView } from '@/lib/invitation';
import { formatEventDate, formatEventTime, hasEndTime, toWibInput } from '@/lib/eventTime';
import { Countdown, dateParts, Gifts, hasGifts, OpenRsvpButton, Photos, Place } from '@/theme/kit';
import { KELUARGA } from '@/theme/kit/hurufTempelan';
import type { AllInvitationData, InvitationEvent } from '@/types/interface';
import { kontras } from '@/lib/kontras';

/** Semua yang dibutuhkan elemen untuk menampilkan isinya */
export interface IsiKanvas {
  data: AllInvitationData;
  view: InvitationView;
  guestName: string;
  /** Di editor: yang kosong memberi tahu apa yang perlu diisi, dan tombolnya tidak berfungsi */
  editor: boolean;
  /** Salinan yang tidak ikut bergerak */
  diam?: boolean;
  buka?: () => void;
}

const HARI = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
/** Sebulan penuh dengan hari acaranya ditandai */
function Bulan({ acara }: { acara: InvitationEvent[] }) {
  const wib = toWibInput(acara[0].startTime);
  const [tahun, bulan] = wib.split('-').map(Number);
  const tanda = new Set(acara.map((a) => toWibInput(a.startTime)).filter((d) => d.startsWith(wib.slice(0, 7))).map((d) => Number(d.slice(8, 10))));
  const mulai = (new Date(Date.UTC(tahun, bulan - 1, 1)).getUTCDay() + 6) % 7;
  return (
    <div className='kv-bulan kv-kartu'>
      <p className='kv-judul'>{new Date(Date.UTC(tahun, bulan - 1, 1)).toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'UTC' })}</p>
      <p className='sr-only'>Tanggal acara: {formatEventDate(acara[0].startTime)}</p>
      <p className='kv-sobekan' aria-hidden='true'><b className='kv-judul'>{Number(wib.slice(8, 10))}</b>{dateParts(acara[0].startTime)?.weekday}</p>
      <div aria-hidden='true'>
        {HARI.map((h) => <b key={h}>{h}</b>)}
        {Array.from({ length: new Date(Date.UTC(tahun, bulan, 0)).getUTCDate() }, (_, i) => <span key={i} data-acara={tanda.has(i + 1) || undefined} style={i ? undefined : { gridColumnStart: mulai + 1 }}>{i + 1}</span>)}
      </div>
    </div>
  );
}

/** Jam atau tanggal besar di samping acaranya */
function Besar({ iso, gaya }: { iso: string; gaya?: string }) {
  const t = dateParts(iso);
  if (!t || (gaya !== 'jam' && gaya !== 'tanggal')) return null;
  return <p className='kv-besar' aria-hidden='true'>{gaya === 'tanggal' ? <>{t.weekday}<b className='kv-judul'>{t.dayPadded}</b>{t.month}</> : <><b className='kv-judul'>{formatEventTime(iso, '').match(/[\d.:]+/)?.[0]}</b>WIB</>}</p>;
}

const ringkas = (iso: string) => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');

function isiFungsi(e: ElFungsi, { data, view, guestName, editor, buka }: IsiKanvas): ReactNode {
  const acara = view.events[0];
  const kosong = (pesan: string) => (editor ? <p className='kv-kosong'>{pesan}</p> : null);
  switch (e.fungsi) {
    case 'buka': return <button type='button' className='k-button' onClick={buka}>{e.isi || 'Buka undangan'}</button>;
    case 'tamu': {
      const nama = guestName || (editor ? 'Nama tamu' : '');
      return nama && <p>{e.isi || 'Kepada Yth.'}<br /><strong style={{ fontSize: '1.2em' }}>{nama}</strong></p>;
    }
    case 'hitung': return acara ? <Countdown target={acara.startTime} /> : kosong('Isi tanggal acaranya di Data acara.');
    case 'acara': return acara ? (
      <ul className='kv-acara'>
        {view.events.map((a) => (
          <li key={a.eventId} className='kv-kartu'>
            <Besar iso={a.startTime} gaya={e.gaya} />
            <h3>{eventName(a)}</h3>
            <p>{formatEventDate(a.startTime)}</p>
            <p>{formatEventTime(a.startTime, a.endTime)}</p>
            <Place event={a} />
          </li>
        ))}
      </ul>
    ) : kosong('Isi waktu dan tempatnya di Data acara.');
    case 'bulan': return acara ? <Bulan acara={view.events} /> : kosong('Isi tanggal acaranya di Data acara.');
    case 'kalender': {
      if (!acara) return kosong('Isi tanggal acaranya di Data acara.');
      const akhir = hasEndTime(acara.startTime, acara.endTime) ? acara.endTime : new Date(new Date(acara.startTime).getTime() + 7200000).toISOString();
      const link = `https://calendar.google.com/calendar/render?${new URLSearchParams({
        action: 'TEMPLATE', text: view.title, dates: `${ringkas(acara.startTime)}/${ringkas(akhir)}`, location: [acara.location, acara.locationDetail].filter(Boolean).join(', '),
      })}`;
      return <a className='k-button' href={link} target='_blank' rel='noopener noreferrer'><CalendarPlus size={16} aria-hidden='true' />{e.isi || 'Simpan ke kalender'}</a>;
    }
    case 'galeri': return view.photos.length ? <Photos photos={view.photos} /> : kosong('Tambahkan foto galeri di Data acara.');
    case 'cerita': {
      const cerita = (data.invitationDataUser.loveStory || []).filter((m) => m.title || m.description);
      return cerita.length ? <ol className='kv-cerita'>{cerita.map((m) => <li key={m.id} className='kv-kartu'><span>{m.date}</span><b>{m.title}</b><p>{m.description}</p></li>)}</ol> : kosong('Tulis ceritanya di Data acara.');
    }
    case 'hadiah': return hasGifts(data.invitationGift) ? <Gifts gift={data.invitationGift} /> : kosong('Isi rekening atau alamat hadiah di Data acara.');
    case 'rsvp': return <OpenRsvpButton />;
  }
}

export default function Fungsi({ e, isi }: { e: ElFungsi; isi: IsiKanvas }) {
  return (
    <div
      className='kv-fungsi' inert={isi.editor} data-gaya={e.gaya} data-mono={e.mono} data-kartu={!!e.latar || undefined}
      style={{ fontFamily: KELUARGA[e.huruf], fontSize: `calc(var(--lb) * ${e.ukuran})`, textAlign: e.rata && (e.rata === 'kiri' ? 'left' : 'right'), '--ink': e.warna, '--accent': e.aksen, '--on-accent': kontras(e.aksen), '--kartu': e.latar, '--huruf-judul': e.huruf === 'isi' ? KELUARGA.tema : undefined, ...(e.radius !== undefined && { '--radius': `calc(var(--lb) * ${e.radius})`, '--sudut': `calc(var(--lb) * ${e.radius})` }) } as CSSProperties}
    >
      {isiFungsi(e, isi)}
    </div>
  );
}
