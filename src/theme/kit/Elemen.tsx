'use client';

// Penanda supaya setiap elemen undangan bisa dipilih, digeser, dan diubah dari editor.
import { createContext, use, type HTMLAttributes, type ReactNode } from 'react';
import type { Tulisan } from '@/lib/susunan';

const Tempat = createContext<{ id: string; luar?: boolean }>({ id: 'hero', luar: true });
const Kalimat = createContext<Tulisan[]>([]);
/** Hiasan yang diulang di tiap foto dibedakan nomornya */
const Nomor = createContext('');
export const NomorProvider = Nomor.Provider;
export const KalimatProvider = Kalimat.Provider;

/** Elemen di dalamnya milik bagian `id`. `luar`: letaknya di luar kotak bagian itu, misalnya hiasan di sambungan. */
export const Di = ({ id, luar, children }: { id: string; luar?: boolean; children: ReactNode }) => <Tempat value={{ id, luar }}>{children}</Tempat>;

export function useEl(el: string) {
  const { id, luar } = use(Tempat);
  const nomor = use(Nomor);
  return { 'data-geser': el + nomor, 'data-di': luar ? id : undefined };
}

/** Kalimat pengguna kalau ada, kalau tidak kalimat bawaan tema */
export function useKalimat(el: string, bawaan: string) {
  const { id } = use(Tempat);
  return use(Kalimat).find((t) => t.bagian === id && t.el === el)?.isi ?? bawaan;
}

interface HiasProps extends HTMLAttributes<HTMLElement> {
  el: string;
  as?: 'div' | 'span' | 'i' | 'b' | 'p';
  /** Menjadi latar bagiannya, jadi ikut berganti saat latarnya diganti. `isi`: gambarnya di dalam. `hilang`: disembunyikan. */
  latar?: boolean | 'isi' | 'hilang';
}

/** Hiasan bawaan tema */
export function Hias({ el, as: Tag = 'div', latar, ...rest }: HiasProps) {
  return <Tag aria-hidden='true' {...useEl(`h-${el}`)} data-latar={latar ? String(latar) : undefined} {...rest} />;
}

interface TulisProps extends HTMLAttributes<HTMLElement> {
  el: string;
  as?: 'p' | 'span' | 'b' | 'h2' | 'h3' | 'blockquote' | 'figcaption';
  children: string;
}

/** Kalimat bawaan yang bisa diganti pengguna */
export function Tulis({ el, as: Tag = 'p', children, ...rest }: TulisProps) {
  return <Tag {...useEl(el)} data-tulis='' {...rest}>{useKalimat(el, children)}</Tag>;
}

/** Tombol yang tulisannya bisa diganti; gambar kecilnya tetap */
export function TombolTema({ el = 'tombol', ikon, children, ...rest }: { el?: string; ikon?: ReactNode; children: string } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'>) {
  return <button type='button' className='k-button' {...useEl(el)} data-tulis='' {...rest}>{ikon}{useKalimat(el, children)}</button>;
}
export function TautanTema({ el = 'tombol', ikon, children, ...rest }: { el?: string; ikon?: ReactNode; children: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'children'>) {
  return <a className='k-button' target='_blank' rel='noopener noreferrer' {...useEl(el)} data-tulis='' {...rest}>{ikon}{useKalimat(el, children)}</a>;
}
/** Isi undangan yang tulisannya berasal dari data, jadi hanya tampilannya yang diatur di sini */
export function El({ el, as: Tag = 'p', ...rest }: { el: string; as?: 'p' | 'h1' | 'h2' | 'h3' | 'div' | 'li' | 'dt' | 'dd' | 'b' } & HTMLAttributes<HTMLElement>) {
  return <Tag {...useEl(el)} {...rest} />;
}
