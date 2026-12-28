'use client';

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import { MODE_KEY } from '@/lib/mode';

const listeners = new Set<() => void>();
const isDark = () => document.documentElement.dataset.mode === 'gelap';

function apply(dark: boolean) {
  if (dark) document.documentElement.dataset.mode = 'gelap';
  else delete document.documentElement.dataset.mode;
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  // Tab lain ikut berubah
  const onStorage = (e: StorageEvent) => e.key === MODE_KEY && apply(e.newValue === 'gelap');
  listeners.add(notify);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(notify);
    window.removeEventListener('storage', onStorage);
  };
}

/** Tombol ganti mode terang dan gelap */
export default function ModeSwitch({ className = '' }: { className?: string }) {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);
  const Icon = dark ? Sun : Moon;
  const label = dark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap';
  return (
    <button
      type='button' aria-label={label} title={label}
      onClick={() => {
        apply(!dark);
        try {
          localStorage.setItem(MODE_KEY, dark ? 'terang' : 'gelap');
        } catch {}
      }}
      className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-(--tinta)/10 focus-visible:outline-2 focus-visible:outline-pink-600 ${className}`}
    >
      <Icon size={20} aria-hidden='true' />
    </button>
  );
}
