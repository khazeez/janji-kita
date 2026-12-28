'use client';

import { useId, useState } from 'react';
import useSWR from 'swr';
import { Copy, Loader2, UserPlus, X } from 'lucide-react';
import { toast } from 'sonner';
import { inputClass } from './fields';

async function call(url: string, method = 'GET', body?: object) {
  const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
  const result = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(result.error || 'Permintaan gagal. Silakan coba lagi.');
  return result.data;
}

/** Pemilik mengundang akun lain untuk ikut mengedit */
export default function EditorCollaborators({ invitationId }: { invitationId: string }) {
  const id = useId();
  const url = `/api/invitation/${invitationId}/collaborators`;
  const { data: emails, error: loadError, mutate } = useSWR<string[], Error>(url, () => call(url));
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const run = async (method: 'POST' | 'DELETE', target: string) => {
    setBusy(true);
    setError('');
    try {
      await call(url, method, { email: target });
      if (method === 'POST') setEmail('');
      await mutate();
    } catch (err) {
      setError(err instanceof TypeError ? 'Koneksi terputus. Silakan coba lagi.' : (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/invitation/${invitationId}/preview`);
      toast.success('Link edit disalin');
    } catch {
      toast.error('Link gagal disalin');
    }
  };

  return (
    <section className='space-y-4'>
      <div>
        <h2 className='text-lg font-bold text-white'>Edit bersama</h2>
        <p className='mt-1 text-sm text-gray-300'>
          Orang yang Anda undang bisa mengubah isi undangan. Daftar tamu, link, dan pembayaran tetap hanya Anda yang mengatur.
        </p>
      </div>
      <form
        className='space-y-2'
        onSubmit={(e) => {
          e.preventDefault();
          run('POST', email);
        }}
      >
        <label htmlFor={id} className='block text-sm font-medium text-gray-300'>Email akun Google-nya</label>
        <div className='flex gap-2'>
          <input
            id={id} type='email' required value={email} placeholder='nama@gmail.com' className={inputClass}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button
            type='submit'
            disabled={busy || !email.trim()}
            className='flex flex-shrink-0 items-center gap-2 rounded-xl bg-pink-600 px-4 text-sm font-semibold text-white hover:bg-pink-500 disabled:opacity-40'
          >
            {busy ? <Loader2 size={18} className='animate-spin' /> : <UserPlus size={18} aria-hidden='true' />} Undang
          </button>
        </div>
        {(error || loadError) && <p role='alert' className='text-sm text-red-300'>{error || loadError?.message}</p>}
      </form>
      {!!emails?.length && (
        <>
          <ul className='divide-y divide-white/10 rounded-2xl border border-white/10'>
            {emails.map((item) => (
              <li key={item} className='flex items-center justify-between gap-3 py-1 pl-4 pr-1'>
                <span className='min-w-0 truncate text-sm text-white'>{item}</span>
                <button
                  onClick={() => run('DELETE', item)}
                  disabled={busy}
                  aria-label={`Cabut akses ${item}`}
                  className='flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl text-gray-400 hover:bg-white/5 hover:text-red-300'
                >
                  <X size={18} />
                </button>
              </li>
            ))}
          </ul>
          <p className='text-sm text-gray-300'>Kami tidak mengirim email. Kirim link ini ke mereka, lalu mereka masuk dengan email di atas.</p>
          <button onClick={copyLink} className='flex min-h-11 items-center gap-2 rounded-xl border border-white/20 px-4 text-sm font-semibold text-white hover:border-white/50'>
            <Copy size={16} aria-hidden='true' /> Salin link edit
          </button>
        </>
      )}
    </section>
  );
}
