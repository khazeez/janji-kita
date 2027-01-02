'use client';

import { useState } from 'react';
import { Loader2, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { convertToWebP } from '@/lib/imageConverter';
import { kunciFoto, pemilikBerkas } from '@/lib/foto';
import { deleteFromR2, uploadToR2 } from '@/lib/uploadToR2';
import { EmptyTag, emptyClass, fieldId } from './fields';

/** Nama berkas selalu baru: kalau alamatnya sama, foto lama masih tampil dari cache */
export async function uploadPhoto(file: File, folder: string, prefix: string) {
  const image = await convertToWebP(file, 0.8, 1200, 1200);
  const blob = await (await fetch(image)).blob();
  return uploadToR2(blob, `${folder}/${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`);
}

// Foto yang dilepas baru dihapus dari penyimpanan saat editor ditutup, supaya masih bisa dikembalikan lewat "urungkan"
const discarded = new Set<string>();
export const discardPhoto = (url: string) => void (url && discarded.add(url));

export function deleteDiscardedPhotos(inUse: (string | undefined)[]) {
  for (const url of discarded) {
    if (inUse.includes(url)) continue;
    const key = kunciFoto(url);
    // Foto dari pustaka akun hanya dihapus lewat pustakanya
    if (key && pemilikBerkas(key)) deleteFromR2(key).catch(() => {});
  }
  discarded.clear();
}

/** Mengunggah satu foto pengganti; foto lamanya dilepas */
export function usePhotoUpload({ folder, prefix, value, onChange }: Pick<Props, 'folder' | 'prefix' | 'value' | 'onChange'>) {
  const [uploading, setUploading] = useState(false);
  const upload = async (file: File) => {
    setUploading(true);
    try {
      const url = await uploadPhoto(file, folder, prefix);
      discardPhoto(value);
      onChange(url);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Foto gagal diunggah. Coba lagi ya.');
    } finally {
      setUploading(false);
    }
  };
  return { uploading, upload };
}

interface Props {
  label: string;
  value: string;
  onChange: (url: string) => void;
  /** Folder di penyimpanan, misalnya invitations/ID/bride-groom */
  folder: string;
  prefix: string;
  name?: string;
  /** Tidak ditandai walau kosong */
  optional?: boolean;
}

export default function ImageUploadField({ label, value, onChange, folder, prefix, name, optional }: Props) {
  const { uploading, upload } = usePhotoUpload({ folder, prefix, value, onChange });
  const isEmpty = !!name && !optional && !value;

  return (
    <div>
      <div className='mb-1.5 flex min-h-6 items-center justify-between gap-3'>
        <span className='text-sm font-medium text-gray-300'>{label}</span>
        {isEmpty && <EmptyTag />}
      </div>
      <div className={`flex items-center gap-4 rounded-xl border border-white/15 p-3 ${isEmpty ? emptyClass : 'bg-white/[0.05]'}`}>
        {value && <img src={value} alt={label} className='h-20 w-20 flex-shrink-0 rounded-lg object-cover' />}
        <label className='relative flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white/10 px-4 text-sm font-semibold text-white hover:bg-white/20 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pink-500'>
          {uploading ? <Loader2 size={18} className='animate-spin' /> : <Upload size={18} aria-hidden='true' />}
          {uploading ? 'Mengunggah…' : value ? 'Ganti foto' : 'Pilih foto'}
          <input
            id={name && fieldId(name)}
            type='file'
            accept='image/*'
            className='sr-only'
            disabled={uploading}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = ''; // supaya berkas yang sama bisa dipilih lagi
              if (file) upload(file);
            }}
          />
        </label>
        {value && (
          <button
            onClick={() => {
              onChange('');
              discardPhoto(value);
            }}
            aria-label={`Hapus ${label.toLowerCase()}`}
            className='flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg text-gray-300 hover:bg-white/10 hover:text-red-300'
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
