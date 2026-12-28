'use client';

import { useEffect, useState } from 'react';
import { QrCode, X } from 'lucide-react';
import type { RsvpStatus } from '@/types/guest';

interface PassData {
  invitationId: string;
  guestCode: string;
  guestName: string;
  maxPax: number;
  rsvpStatus: RsvpStatus;
  rsvpPax: number | null;
}

const OPTIONS: { value: RsvpStatus; label: string }[] = [
  { value: 'ATTENDING', label: 'Hadir' },
  { value: 'MAYBE', label: 'Ragu-ragu' },
  { value: 'NOT_ATTENDING', label: 'Tidak hadir' },
];

/** Kartu tamu: konfirmasi kehadiran + QR check-in. Hanya muncul di link personal (?g=KODE). */
export default function GuestPass({ invitationId }: { invitationId: string }) {
  const [guest, setGuest] = useState<PassData | null>(null);
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<RsvpStatus>('PENDING');
  const [pax, setPax] = useState(1);
  const [qr, setQr] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    const code = new URLSearchParams(window.location.search).get('g');
    if (!code) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/rsvp/${encodeURIComponent(code)}`);
        if (!res.ok) return;
        const { data } = (await res.json()) as { data: PassData };
        if (cancelled || data.invitationId !== invitationId) return;
        setGuest(data);
        setStatus(data.rsvpStatus);
        setPax(data.rsvpPax || 1);
        const { toDataURL } = await import('qrcode');
        const url = await toDataURL(data.guestCode, { width: 480, margin: 2 });
        if (!cancelled) setQr(url);
      } catch (error) {
        console.error('Error loading guest pass:', error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [invitationId]);

  if (!guest) return null;

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/rsvp/${guest.guestCode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, pax }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      setGuest(result.data);
      setMessage({ ok: true, text: 'Terima kasih, konfirmasi Anda tersimpan.' });
    } catch {
      setMessage({ ok: false, text: 'Konfirmasi gagal disimpan. Silakan coba lagi.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <button
        type='button'
        onClick={() => setOpen(true)}
        className='fixed bottom-6 left-4 z-[90] flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-gray-900 text-sm font-semibold shadow-xl'
      >
        <QrCode size={18} />
        {guest.rsvpStatus === 'PENDING' ? 'Konfirmasi hadir' : 'QR tamu'}
      </button>

      {open && (
        <div
          className='fixed inset-0 z-[110] bg-black/70 flex items-end sm:items-center justify-center'
          onClick={() => setOpen(false)}
        >
          <div
            role='dialog'
            aria-modal='true'
            aria-label='Kartu tamu'
            onClick={(e) => e.stopPropagation()}
            className='relative w-full max-w-sm max-h-[92vh] overflow-y-auto bg-white text-gray-900 rounded-t-3xl sm:rounded-3xl p-6 space-y-5'
          >
            <button
              type='button'
              onClick={() => setOpen(false)}
              aria-label='Tutup'
              className='absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100'
            >
              <X size={20} />
            </button>

            <div className='pr-10'>
              <p className='text-sm text-gray-500'>Undangan untuk</p>
              <h2 className='text-xl font-bold break-words'>{guest.guestName}</h2>
            </div>

            <div className='space-y-3'>
              <p className='text-sm font-medium'>Apakah Anda akan hadir?</p>
              <div className='grid grid-cols-3 gap-2'>
                {OPTIONS.map((o) => (
                  <button
                    key={o.value}
                    type='button'
                    aria-pressed={status === o.value}
                    onClick={() => setStatus(o.value)}
                    className={`py-2.5 rounded-xl text-sm font-medium border ${
                      status === o.value
                        ? 'bg-pink-600 border-pink-600 text-white'
                        : 'border-gray-300 text-gray-700'
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>

              {status !== 'NOT_ATTENDING' && status !== 'PENDING' && (
                <div className='flex items-center justify-between'>
                  <span className='text-sm'>Jumlah orang (maks. {guest.maxPax})</span>
                  <div className='flex items-center gap-3'>
                    <button type='button' aria-label='Kurangi' disabled={pax <= 1} onClick={() => setPax(pax - 1)}
                      className='w-10 h-10 rounded-full border border-gray-300 text-lg disabled:opacity-30'>−</button>
                    <span className='w-6 text-center font-bold'>{pax}</span>
                    <button type='button' aria-label='Tambah' disabled={pax >= guest.maxPax} onClick={() => setPax(pax + 1)}
                      className='w-10 h-10 rounded-full border border-gray-300 text-lg disabled:opacity-30'>+</button>
                  </div>
                </div>
              )}

              <button
                type='button'
                onClick={save}
                disabled={saving || status === 'PENDING'}
                className='w-full py-3 rounded-xl bg-gray-900 text-white font-semibold disabled:opacity-40'
              >
                {saving ? 'Menyimpan...' : 'Simpan konfirmasi'}
              </button>
              {message && (
                <p role='status' className={`text-sm text-center ${message.ok ? 'text-green-700' : 'text-red-600'}`}>
                  {message.text}
                </p>
              )}
            </div>

            {guest.rsvpStatus !== 'NOT_ATTENDING' && qr && (
              <div className='border-t border-gray-200 pt-5 text-center space-y-2'>
                <img src={qr} alt={`QR check-in ${guest.guestCode}`} className='w-48 h-48 mx-auto' />
                <p className='font-mono tracking-widest text-sm'>{guest.guestCode}</p>
                <p className='text-xs text-gray-500'>Tunjukkan QR ini ke penerima tamu saat tiba.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
