'use client';

import { useLayoutEffect, useRef } from 'react';
import { Check, ImagePlus, Loader2, SlidersHorizontal, Trash2 } from 'lucide-react';
import type { EditorField } from '@/lib/editorFields';
import { fromWibInput, toWibInput } from '@/lib/eventTime';
import { inputClass } from './fields';
import { discardPhoto, usePhotoUpload } from './ImageUploadField';

interface Props {
  field: EditorField;
  invitationId: string;
  /** Membedakan isian tanggal sebelum dan sesudah diurungkan */
  version: number;
  onChange: (value: string) => void;
  onClose: () => void;
  /** Membuka panel lengkapnya */
  onMore: () => void;
}

const iconButton = 'flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl hover:bg-white/10';

function PhotoActions({ field, invitationId, onChange, onClose }: Pick<Props, 'field' | 'invitationId' | 'onChange' | 'onClose'>) {
  const isGallery = field.tab === 'gallery';
  const { uploading, upload } = usePhotoUpload({
    folder: `invitations/${invitationId}/${isGallery ? 'gallery' : 'bride-groom'}`,
    prefix: isGallery ? 'img' : field.name.replace('PhotoUrl', ''),
    value: field.value,
    onChange,
  });
  return (
    <div className='flex gap-2'>
      <label className='relative flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold hover:bg-white/20 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pink-500'>
        {uploading ? <Loader2 size={18} className='animate-spin' /> : <ImagePlus size={18} aria-hidden='true' />}
        {uploading ? 'Mengunggah…' : 'Ganti foto'}
        <input
          type='file' accept='image/*' className='sr-only' disabled={uploading} autoFocus
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) upload(file);
          }}
        />
      </label>
      <button
        onClick={() => {
          discardPhoto(field.value);
          onChange('');
          onClose();
        }}
        disabled={uploading}
        className='flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-red-300 hover:bg-white/10 disabled:opacity-40'
      >
        <Trash2 size={18} aria-hidden='true' /> Hapus
      </button>
    </div>
  );
}

/** Kotak kecil untuk mengubah bagian yang diklik di kanvas */
export default function QuickEdit({ field, invitationId, version, onChange, onClose, onMore }: Props) {
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const id = `cepat-${field.name}`;

  useLayoutEffect(() => {
    const input = ref.current;
    if (!input) return;
    input.focus({ preventScroll: true });
    if (input.type !== 'datetime-local') input.setSelectionRange(input.value.length, input.value.length);
  }, [field.name]);

  const shared = { ref, id, className: inputClass };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onClose();
      }}
      className='p-3'
    >
      <div className='mb-1 flex items-center gap-1'>
        <label htmlFor={field.kind === 'photo' ? undefined : id} className='min-w-0 flex-1 truncate pl-1 text-sm font-semibold'>{field.label}</label>
        <button type='button' onClick={onMore} aria-label='Buka semua isian' title='Buka semua isian' className={`${iconButton} text-gray-300`}>
          <SlidersHorizontal size={18} />
        </button>
        <button type='submit' aria-label='Selesai' title='Selesai' className={`${iconButton} text-pink-400`}>
          <Check size={22} />
        </button>
      </div>
      {field.kind === 'photo' ? (
        <PhotoActions key={field.name} {...{ field, invitationId, onChange, onClose }} />
      ) : field.kind === 'time' ? (
        <input
          key={`${field.name}-${version}`} {...shared} type='datetime-local' defaultValue={toWibInput(field.value)}
          onChange={(e) => {
            const iso = e.target.validity.badInput ? '' : fromWibInput(e.target.value);
            if (iso) onChange(iso);
          }}
        />
      ) : field.kind === 'multiline' ? (
        <textarea {...shared} rows={2} maxLength={field.maxLength} value={field.value} onChange={(e) => onChange(e.target.value)} className={`${inputClass} resize-none`} />
      ) : (
        <input
          {...shared} value={field.value} maxLength={field.maxLength} autoComplete='off'
          inputMode={field.kind === 'url' ? 'url' : field.kind === 'number' ? 'numeric' : 'text'}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </form>
  );
}
