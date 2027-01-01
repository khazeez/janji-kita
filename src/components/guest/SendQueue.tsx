'use client';

import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { field, primaryButton, quietButton } from '@/components/layout/dashboard-ui/styles';
import { MESSAGE_TEMPLATES } from '@/lib/messageTemplates';
import { nextToSend } from '@/lib/sendQueue';
import type { Guest } from '@/types/guest';

/**
 * Mengirim undangan satu per satu. WhatsApp tidak mengizinkan kirim massal dan browser memblokir banyak tab sekaligus,
 * jadi sekali ketuk membuka satu obrolan, lalu tamu berikutnya sudah menunggu begitu pengguna kembali.
 */
export default function SendQueue({ guests, templateId, onTemplate, message, onSend }: {
  guests: Guest[]; templateId: string; onTemplate: (id: string) => void; message: (g: Guest) => string; onSend: (g: Guest) => void;
}) {
  const [group, setGroup] = useState('');
  const [skipped, setSkipped] = useState<string[]>([]);
  const groups = [...new Set(guests.map((g) => g.guestGroup).filter((g): g is string => !!g))].sort();
  const members = guests.filter((g) => !group || g.guestGroup === group);
  const sent = members.filter((g) => g.sentAt).length;
  const next = nextToSend(members, skipped);

  return (
    <div className='space-y-5'>
      <div className='grid gap-3 sm:grid-cols-2'>
        <label className='space-y-1.5 text-sm text-gray-300'>
          <span>Gaya pesan</span>
          <select value={templateId} onChange={(e) => onTemplate(e.target.value)} className={`${field} w-full`}>
            {MESSAGE_TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </label>
        {groups.length > 0 && (
          <label className='space-y-1.5 text-sm text-gray-300'>
            <span>Kirim ke</span>
            <select value={group} onChange={(e) => setGroup(e.target.value)} className={`${field} w-full`}>
              <option value=''>Semua tamu</option>
              {groups.map((name) => <option key={name} value={name}>Grup {name}</option>)}
            </select>
          </label>
        )}
      </div>

      <div>
        <div role='progressbar' aria-label='Undangan terkirim' aria-valuemin={0} aria-valuemax={members.length} aria-valuenow={sent} className='h-1.5 overflow-hidden rounded-full bg-(--tinta)/15'>
          <div className='h-full rounded-full bg-pink-600 transition-[width] duration-300' style={{ width: `${members.length ? (sent / members.length) * 100 : 0}%` }} />
        </div>
        <p role='status' className='mt-2 text-sm text-gray-400'>{sent} dari {members.length} tamu sudah dikirimi</p>
      </div>

      {next ? (
        <div>
          <p className='text-sm text-gray-400'>Giliran</p>
          <p className='judul break-words text-3xl leading-tight'>{next.guestName}</p>
          <p className='text-sm text-gray-400'>{[next.guestGroup, next.phone || 'Belum ada nomor, pilih kontaknya di WhatsApp'].filter(Boolean).join(' · ')}</p>
          <details className='mt-3 text-sm'>
            <summary className='flex min-h-11 w-fit cursor-pointer items-center font-medium underline underline-offset-4'>Lihat pesannya</summary>
            <p className='whitespace-pre-line break-words border-l-2 border-pink-600 pl-4 leading-relaxed text-gray-300'>{message(next)}</p>
          </details>
          <div className='mt-3 flex items-center gap-2'>
            <button onClick={() => onSend(next)} className={`${primaryButton} max-sm:flex-1`}><Send size={16} aria-hidden='true' /> Buka WhatsApp</button>
            <button onClick={() => setSkipped([...skipped, next.guestId])} className={quietButton}>Lewati dulu</button>
          </div>
        </div>
      ) : (
        <div className='flex flex-wrap items-center gap-x-3 gap-y-1'>
          <CheckCircle2 size={22} className='text-green-400' aria-hidden='true' />
          <p className='font-semibold'>{sent === members.length ? 'Semua tamu sudah dikirimi.' : `Sisa ${members.length - sent} tamu yang tadi dilewati.`}</p>
          {sent < members.length && <button onClick={() => setSkipped([])} className={quietButton}>Lanjutkan yang dilewati</button>}
        </div>
      )}
    </div>
  );
}
