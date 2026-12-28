'use client';

import { useId, useState, useSyncExternalStore } from 'react';
import { toast } from 'sonner';
import { slugProblem } from '@/lib/slug';
import { inputClass } from './fields';

interface Props {
  invitationId: string;
  slug: string;
  isActive: boolean;
  onSaved: (slug: string) => void;
}

/** Link punya tombol simpan sendiri: mengganti link mematikan link yang sudah dibagikan */
export default function EditorSlug({ invitationId, slug, isActive, onSaved }: Props) {
  const id = useId();
  const host = useSyncExternalStore(() => () => {}, () => window.location.host, () => '');
  const [value, setValue] = useState(slug);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const next = value.replace(/-$/, '');
    const problem = slugProblem(next);
    if (problem) return setError(problem);
    setSaving(true);
    try {
      const res = await fetch('/api/invitation/slug', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitationId, newUrl: next }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Link gagal disimpan.');
      setValue(next);
      onSaved(next);
      toast.success('Link undangan diganti');
    } catch (err) {
      setError(err instanceof TypeError ? 'Koneksi terputus. Silakan coba lagi.' : (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className='space-y-2'>
      <label htmlFor={id} className='block text-sm font-medium text-gray-300'>Link undangan: {host}/…</label>
      <div className='flex gap-2'>
        <input
          id={id}
          value={value}
          maxLength={60}
          autoCapitalize='none'
          onChange={(e) => {
            setValue(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-').replace(/^-/, ''));
            setError('');
          }}
          className={inputClass}
        />
        <button
          type='submit'
          disabled={saving || value === slug}
          className='flex-shrink-0 rounded-xl bg-gray-700 px-4 text-sm font-semibold text-white hover:bg-gray-600 disabled:opacity-40'
        >
          {saving ? 'Menyimpan…' : 'Ganti'}
        </button>
      </div>
      {error && <p role='alert' className='text-sm text-red-300'>{error}</p>}
      {isActive && <p className='text-sm text-gray-400'>Kalau diganti, link lama yang sudah dibagikan tidak bisa dibuka lagi.</p>}
    </form>
  );
}
