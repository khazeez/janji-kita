'use client';

import { Plus, Trash2 } from 'lucide-react';
import type { InvitationEvent } from '@/types/interface';
import { eventName } from '@/lib/invitation';
import { hasEndTime } from '@/lib/eventTime';
import { TextField, TimeField } from './fields';

/** Jam mulai digeser, lamanya acara tetap sama */
function moveStart(event: InvitationEvent, startTime: string): InvitationEvent {
  if (!startTime) return event;
  const duration = hasEndTime(event.startTime, event.endTime)
    ? new Date(event.endTime).getTime() - new Date(event.startTime).getTime() : 0;
  return { ...event, startTime, endTime: new Date(new Date(startTime).getTime() + duration).toISOString() };
}

interface Props {
  events: InvitationEvent[];
  onChange: (events: InvitationEvent[]) => void;
}

export default function EditorEvent({ events, onChange }: Props) {
  const update = (index: number, patch: Partial<InvitationEvent>) =>
    onChange(events.map((event, i) => (i === index ? { ...event, ...patch } : event)));

  const add = () => {
    const last = events[events.length - 1];
    onChange([...events, {
      ...last, eventId: crypto.randomUUID(), eventType: 'OTHER', eventName: '', endTime: last.startTime,
    }]);
  };

  return (
    <div className='space-y-10'>
      {events.map((event, index) => {
        const endBeforeStart = new Date(event.endTime).getTime() < new Date(event.startTime).getTime();
        return (
          <section key={event.eventId} className='space-y-5'>
            <div className='flex items-center justify-between gap-3'>
              <h3 className='text-lg font-bold text-white'>{eventName(event)}</h3>
              {events.length > 1 && (
                <button
                  onClick={() => onChange(events.filter((_, i) => i !== index))}
                  aria-label={`Hapus ${eventName(event)}`}
                  className='flex h-11 w-11 items-center justify-center rounded-xl text-gray-400 hover:bg-white/5 hover:text-red-300'
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
            <TextField
              label='Nama bagian acara (opsional)' name={`${event.eventId}-name`} optional placeholder={eventName({ ...event, eventName: '' })} maxLength={100}
              value={event.eventName || ''} onChange={(value) => update(index, { eventName: value })}
            />
            <div className='grid gap-5'>
              <TimeField
                label='Mulai (WIB)' name={`${event.eventId}-start`} iso={event.startTime}
                onChange={(iso) => iso && update(index, moveStart(event, iso))}
              />
              <div>
                <TimeField
                  key={event.startTime}
                  label='Selesai (opsional)'
                  iso={hasEndTime(event.startTime, event.endTime) ? event.endTime : ''}
                  onChange={(iso) => update(index, { endTime: iso || event.startTime })}
                />
                {endBeforeStart && <p className='mt-1.5 text-sm text-red-300'>Harus setelah jam mulai.</p>}
              </div>
            </div>
            <TextField
              label='Nama lokasi' name={`${event.eventId}-location`} placeholder='Gedung Serbaguna Melati' maxLength={200}
              value={event.location} onChange={(value) => update(index, { location: value })}
            />
            <TextField
              label='Alamat lengkap' name={`${event.eventId}-detail`} multiline maxLength={500}
              value={event.locationDetail} onChange={(value) => update(index, { locationDetail: value })}
            />
            <TextField
              label='Link Google Maps' name={`${event.eventId}-maps`} placeholder='https://maps.app.goo.gl/…' inputMode='url'
              value={event.mapsUrl} onChange={(value) => update(index, { mapsUrl: value })}
            />
          </section>
        );
      })}
      {events.length > 0 && events.length < 10 && (
        <button
          onClick={add}
          className='flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 text-sm font-semibold text-gray-300 hover:border-pink-500 hover:text-white'
        >
          <Plus size={18} /> Tambah bagian acara
        </button>
      )}
    </div>
  );
}
