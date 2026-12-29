import { useId } from 'react';
import { fromWibInput, toWibInput } from '@/lib/eventTime';

export const inputClass =
  'w-full min-h-12 bg-white/[0.05] border border-white/15 rounded-xl px-4 py-3 text-base md:text-sm text-white [color-scheme:dark] placeholder:text-white/40 focus:outline-none focus:border-pink-500';
export const emptyClass = 'border-amber-400/70! bg-amber-400/10!';
export const fieldId = (name: string) => `isi-${name}`;

/** Tanda untuk isian yang kosong. Pakai teks, bukan warna saja. */
export function EmptyTag() {
  return <span className='rounded-md bg-amber-400/15 px-2 py-0.5 text-xs font-semibold text-amber-300'>Belum diisi</span>;
}

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Isian yang perlu diisi: ditandai selama kosong, dan bisa dituju dari daftar kelengkapan */
  name?: string;
  /** Bisa dituju, tapi tidak ditandai walau kosong */
  optional?: boolean;
  placeholder?: string;
  multiline?: boolean;
  inputMode?: 'url' | 'text' | 'numeric';
  maxLength?: number;
}

export function TextField({ label, value, onChange, name, optional, multiline, ...rest }: Props) {
  const autoId = useId();
  const id = name ? fieldId(name) : autoId;
  const isEmpty = !!name && !optional && !value.trim();
  const Input = multiline ? 'textarea' : 'input';
  return (
    <div>
      <div className='mb-1.5 flex min-h-6 items-center justify-between gap-3'>
        <label htmlFor={id} className='text-sm font-medium text-gray-300'>{label}</label>
        {isEmpty && <EmptyTag />}
      </div>
      <Input
        id={id}
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value)}
        className={`${inputClass} ${isEmpty ? emptyClass : ''} ${multiline ? 'h-24 resize-none' : ''}`}
        {...rest}
      />
    </div>
  );
}

/** Nilai awal saja yang diatur: input tanggal kosong sebentar saat diketik, dan itu tidak boleh mereset isian */
export function TimeField({ label, iso, onChange, name }: { label: string; iso: string; onChange: (iso: string) => void; name?: string }) {
  const autoId = useId();
  const id = name ? fieldId(name) : autoId;
  return (
    <div>
      <label htmlFor={id} className='mb-1.5 block text-sm font-medium text-gray-300'>{label}</label>
      <input
        id={id}
        type='datetime-local'
        defaultValue={toWibInput(iso)}
        onChange={(e) => {
          if (!e.target.validity.badInput) onChange(fromWibInput(e.target.value));
        }}
        className={inputClass}
      />
    </div>
  );
}
