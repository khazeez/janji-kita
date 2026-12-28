'use client';

import { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { deletePhoto, uploadPhoto } from './ImageUploadField';
import { EmptyTag, emptyClass, fieldId } from './fields';

const MAX = 30;

interface Props {
  photos: string[];
  folder: string;
  onChange: (photos: string[]) => void;
}

export default function EditorGallery({ photos: raw, folder, onChange }: Props) {
  const photos = raw.filter(Boolean);
  const latest = useRef(photos); // unggahan lama tidak boleh menghapus perubahan yang lebih baru
  latest.current = photos;
  const [uploading, setUploading] = useState(0);

  const upload = async (files: File[]) => {
    const picked = files.slice(0, MAX - photos.length);
    if (picked.length < files.length) toast.info(`Galeri memuat paling banyak ${MAX} foto.`);
    setUploading(picked.length);
    let failed = 0;
    for (const file of picked) {
      try {
        const url = await uploadPhoto(file, folder, 'img');
        latest.current = [...latest.current, url];
        onChange(latest.current);
      } catch (error) {
        console.error('Upload error:', error);
        failed += 1;
      }
      setUploading((n) => n - 1);
    }
    if (failed) toast.error(`${failed} foto gagal diunggah. Silakan coba lagi.`);
  };

  return (
    <div className='space-y-5'>
      <div className='flex items-center justify-between gap-3'>
        <h3 className='text-lg font-bold text-white'>Galeri foto</h3>
        {photos.length ? <span className='text-sm text-gray-400'>{photos.length} foto</span> : <EmptyTag />}
      </div>
      <ul className='grid grid-cols-3 gap-3'>
        {photos.map((photo, i) => (
          <li key={photo} className='relative aspect-square overflow-hidden rounded-xl bg-white/5'>
            <img src={photo} alt={`Foto ${i + 1}`} loading='lazy' className='h-full w-full object-cover' />
            <button
              onClick={() => {
                onChange(photos.filter((p) => p !== photo));
                deletePhoto(photo);
              }}
              aria-label={`Hapus foto ${i + 1}`}
              className='absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-lg bg-black/70 text-white hover:bg-red-600'
            >
              <Trash2 size={18} />
            </button>
          </li>
        ))}
        {photos.length < MAX && (
          <li className={photos.length ? 'aspect-square' : 'col-span-3 h-32'}>
            <label
              className={`relative flex h-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-center text-sm font-semibold text-white hover:border-pink-500 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pink-500 ${
                photos.length ? 'border-white/25' : emptyClass
              }`}
            >
              {uploading ? <Loader2 size={22} className='animate-spin' /> : <ImagePlus size={22} aria-hidden='true' />}
              {uploading ? `Sisa ${uploading} foto` : 'Tambah foto'}
              <input
                id={fieldId('gallery')}
                type='file'
                accept='image/*'
                multiple
                className='sr-only'
                disabled={uploading > 0}
                onChange={(e) => {
                  const files = [...(e.target.files || [])];
                  e.target.value = '';
                  if (files.length) upload(files);
                }}
              />
            </label>
          </li>
        )}
      </ul>
    </div>
  );
}
