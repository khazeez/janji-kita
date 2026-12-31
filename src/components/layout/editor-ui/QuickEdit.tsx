'use client';

import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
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
          type='file' accept='image/*' className='sr-only' disabled={uploading}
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

/** Isian untuk nama, tanggal, lokasi, atau foto yang terpilih di kanvas */
export default function QuickEdit({ field, invitationId, version, onChange, onClose, onMore }: Props) {
  const id = `cepat-${field.name}`;

  const shared = { id, className: inputClass };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className='mb-1 flex items-center justify-between gap-3'>
        <label htmlFor={field.kind === 'photo' ? undefined : id} className='min-w-0 truncate text-sm text-gray-300'>{field.label}</label>
        <button type='button' onClick={onMore} className='min-h-11 flex-shrink-0 text-sm font-semibold text-pink-400 hover:underline'>Isian lengkap</button>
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
