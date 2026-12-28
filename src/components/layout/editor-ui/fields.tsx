import { useId } from 'react';

export const inputClass =
  'w-full min-h-11 bg-white/[0.05] border border-white/15 rounded-xl px-4 py-3 text-base md:text-sm text-white [color-scheme:dark] placeholder:text-white/40 focus:outline-none focus:border-pink-500';

interface Props {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  inputMode?: 'url' | 'text';
  maxLength?: number;
}

export function TextField({ label, value, onChange, multiline, ...rest }: Props) {
  const id = useId();
  const Input = multiline ? 'textarea' : 'input';
  return (
    <div>
      <label htmlFor={id} className='mb-1.5 block text-sm font-medium text-gray-300'>{label}</label>
      <Input
        id={id}
        value={value}
        onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value)}
        className={`${inputClass} ${multiline ? 'h-24 resize-none' : ''}`}
        {...rest}
      />
    </div>
  );
}
