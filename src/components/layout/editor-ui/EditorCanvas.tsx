'use client';

import { Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Loader2, Minus, MousePointerClick, Move, PencilLine, Plus } from 'lucide-react';
import ThemePreview, { type PreviewPart } from '@/components/invitation/ThemePreview';
import { findField, hitTest, scrollToTarget, type Hit } from '@/lib/canvasHit';
import type { EditorField } from '@/lib/editorFields';
import { layarKanvas, pilihanDi, type Pilihan } from '@/lib/kanvasSusun';
import type { Susunan } from '@/lib/susunan';
import SusunKanvas from './SusunKanvas';
import { SERET, type TempelanBaru } from './EditorHiasan';
import type { AllInvitationData } from '@/types/interface';

const ZOOMS = [0.75, 1, 1.25, 1.5, 2];

interface Props {
  data: AllInvitationData;
  fields: EditorField[];
  /** Isian yang sedang diubah */
  selected?: string;
  showCover: boolean;
  onShowCover: (show: boolean) => void;
  part?: PreviewPart;
  isDesktop: boolean;
  onSelect: (field?: EditorField) => void;
  /** Kotak edit yang menempel di bagian terpilih (desktop) */
  toolbar?: ReactNode;
  notice?: ReactNode;
  /** Mode geser: yang diklik dipindahkan, bukan diisi */
  geser: boolean;
  /** Panel HP sedang terbuka, jadi kanvasnya tinggal sedikit */
  sempit: boolean;
  onGeser: (geser: boolean) => void;
  susun: {
    susunan: Susunan;
    tema: string;
    pilihan?: Pilihan;
    onPilih: (p?: Pilihan) => void;
    onUbah: (ubah: (s: Susunan) => Susunan) => void;
    onHapus: () => void;
    onMenutupi: (menutupi: boolean) => void;
    onTambah: (item: TempelanBaru, x?: number, y?: number) => void;
  };
}

/** Undangan yang bisa diklik: bagian yang diklik langsung bisa diubah */
export default function EditorCanvas({ data, fields, selected, showCover, onShowCover, part, isDesktop, onSelect, toolbar, notice, geser, sempit, onGeser, susun }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const outline = useRef<HTMLDivElement>(null);
  const hover = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const hit = useRef<Hit | null>(null);
  const clicked = useRef<Node>(undefined); // bagian yang diklik tetap terpilih walau tulisannya juga tampil di tempat lain
  const [zoom, setZoom] = useState(1);
  const [message, setMessage] = useState('');

  const latest = useRef(fields);
  latest.current = fields;
  const screen = () => wrap.current?.querySelector('[data-layar]') ?? null;

  const place = useCallback((box: HTMLElement | null, target: Hit['target'] | null) => {
    const root = screen();
    if (!box || !root) return null;
    const rect = target?.getBoundingClientRect();
    const view = root.getBoundingClientRect();
    const top = Math.max(rect?.top ?? 0, view.top);
    const bottom = Math.min(rect?.bottom ?? 0, view.bottom);
    if (!rect?.width || bottom - top < 4) {
      box.style.visibility = 'hidden';
      return null;
    }
    const base = wrap.current!.getBoundingClientRect();
    const left = Math.max(rect.left, view.left);
    const right = Math.min(rect.right, view.right);
    Object.assign(box.style, {
      visibility: 'visible', width: `${right - left + 10}px`, height: `${bottom - top + 8}px`,
      transform: `translate(${left - base.left - 5}px, ${top - base.top - 4}px)`,
    });
    return { left: left - base.left, right: right - base.left, top: top - base.top, bottom: bottom - base.top, width: base.width, height: base.height };
  }, []);

  /** Ditulis langsung ke style: posisinya berubah tiap kali undangan digulir */
  const measure = useCallback((name?: string) => {
    const root = screen();
    if (!root) return;
    const old = hit.current;
    const node = old?.target instanceof Range ? old.target.startContainer : old?.target;
    const isStale = !old || old.field.name !== name || !node?.isConnected
      || (old.target instanceof Range ? old.target.collapsed : !old.target.getBoundingClientRect().width);
    if (isStale) hit.current = name ? findField(root, latest.current, name, clicked.current) : null;
    const at = place(outline.current, hit.current?.target ?? null);
    const box = bar.current;
    if (!box || !at) return;
    const { offsetWidth: w, offsetHeight: h } = box;
    const below = at.bottom + 14;
    const top = below + h < at.height - 8 ? below : at.top - h - 14 > 8 ? at.top - h - 14 : at.height - h - 8;
    const left = Math.min(Math.max((at.left + at.right - w) / 2, 8), at.width - w - 8);
    box.style.transform = `translate(${left}px, ${top}px)`;
  }, [place]);

  // Tulisannya berubah, jadi posisinya dicari ulang
  useEffect(() => {
    hit.current = null;
    measure(selected);
    if (!selected) return;
    // Tema punya animasi masuk dan foto yang menyusul dimuat
    const timer = setInterval(() => measure(selected), 400);
    return () => clearInterval(timer);
  }, [data, selected, showCover, zoom, measure]);

  // Dipilih dari panel: gulir ke tempatnya, dan buka isi undangan kalau tidak ada di pembuka
  const coverRef = useRef({ showCover, onShowCover });
  coverRef.current = { showCover, onShowCover };
  useEffect(() => {
    if (!selected) return;
    const show = () => {
      const root = screen();
      const found = root && findField(root, latest.current, selected, clicked.current);
      if (found) {
        const view = root.getBoundingClientRect();
        const rect = found.target.getBoundingClientRect();
        if (rect.top < view.top + 8 || rect.bottom > view.bottom - 8) scrollToTarget(root, found.target);
      } else if (coverRef.current.showCover && latest.current.find((f) => f.name === selected)?.value) {
        coverRef.current.onShowCover(false);
      }
    };
    // Di HP ruang kanvas menciut setelah papan ketik terbuka
    const timers = [120, 600].map((ms) => setTimeout(show, ms));
    return () => timers.forEach(clearTimeout);
  }, [selected, showCover]);

  useEffect(() => {
    const element = wrap.current;
    if (!element) return;
    let frame = 0;
    const follow = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (hover.current) hover.current.style.visibility = 'hidden';
        measure(selected);
      });
    };
    element.addEventListener('scroll', follow, { capture: true, passive: true });
    const ro = new ResizeObserver(follow);
    ro.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener('scroll', follow, { capture: true });
      ro.disconnect();
    };
  }, [measure, selected]);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 2600);
    return () => clearTimeout(timer);
  }, [message]);

  const inScreen = (target: EventTarget) => screen()?.contains(target as Node);

  // Tombol dan tautan di undangan tidak dijalankan di sini; ada "Coba undangan" untuk itu
  const click = (e: React.MouseEvent) => {
    const root = screen();
    if (!root || !inScreen(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    let { clientX: x, clientY: y } = e;
    if (e.detail === 0) { // ditekan lewat keyboard
      const rect = (e.target as Element).getBoundingClientRect();
      [x, y] = [rect.left + rect.width / 2, rect.top + rect.height / 2];
    }
    // Hiasan buatan sendiri tidak punya isian, jadi langsung bisa dipindahkan
    const hiasan = pilihanDi(root, x, y)[0];
    if (hiasan?.jenis === 'tempel') return susun.onPilih(hiasan);
    const found = hitTest(root, latest.current, x, y);
    if (hover.current) hover.current.style.visibility = 'hidden';
    if (!found) {
      if (!selected) setMessage('Bagian ini bawaan tema. Klik nama, tanggal, lokasi, atau foto.');
      return onSelect(undefined);
    }
    setMessage('');
    clicked.current = found.target instanceof Range ? found.target.startContainer : found.target;
    onSelect(found.field);
  };

  const pointer = useRef(0);
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const { clientX, clientY, target } = e;
    cancelAnimationFrame(pointer.current);
    pointer.current = requestAnimationFrame(() => {
      const root = screen();
      const found = root && inScreen(target) ? hitTest(root, latest.current, clientX, clientY) : null;
      const isSame = found?.field.name === selected;
      place(hover.current, found && !isSame ? found.target : null);
      if (root instanceof HTMLElement) root.classList.toggle('bisa-diubah', !!found);
    });
  };

  const step = (by: number) => setZoom((z) => ZOOMS[Math.min(Math.max(ZOOMS.indexOf(z) + by, 0), ZOOMS.length - 1)]);
  const chip = 'rounded-full border border-white/15 bg-gray-900 shadow-lg';

  return (
    <div className='bg-gray-950 relative flex min-h-0 min-w-0 flex-1 flex-col'>
      <div
        ref={wrap} onClickCapture={geser ? undefined : click} onPointerMove={geser ? undefined : move}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes(SERET)) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
        }}
        onDrop={(e) => {
          const item = e.dataTransfer.getData(SERET);
          if (!item) return;
          e.preventDefault();
          susun.onTambah(JSON.parse(item), e.clientX, e.clientY);
        }}
        onPointerLeave={() => place(hover.current, null)}
        className={`kanvas ${geser ? 'kanvas-geser' : ''} relative min-h-0 flex-1 overflow-hidden ${isDesktop ? 'pt-14' : ''}`}
      >
        {/* Tema yang baru diunduh cukup mengganti kanvas, bukan seluruh editor */}
        <Suspense fallback={<Loader2 aria-label='Memuat tema' className='absolute inset-0 m-auto h-8 w-8 animate-spin text-pink-500' />}>
          <ThemePreview data={data} startOpen={!showCover} part={part} fill={!isDesktop} zoom={zoom} />
        </Suspense>
        <div ref={hover} aria-hidden='true' style={{ visibility: 'hidden' }} className='pointer-events-none absolute left-0 top-0 rounded-md border-2 border-dashed border-[#e0166f]' />
        <div ref={outline} aria-hidden='true' style={{ visibility: 'hidden' }} className='pointer-events-none absolute left-0 top-0 rounded-md border-2 border-[#e0166f] shadow-[0_0_0_2px_#fff]' />
        {geser && <SusunKanvas wrap={wrap} {...susun} />}
        {toolbar && (
          <div ref={bar} className='absolute left-0 top-0 z-20 w-80 rounded-2xl border border-white/15 bg-gray-900 shadow-2xl'>{toolbar}</div>
        )}
      </div>

      <div className={`pointer-events-none absolute inset-x-0 top-2 z-10 flex flex-col items-center gap-2 px-3 ${(selected || susun.pilihan) && !isDesktop ? 'hidden' : ''}`}>
        <div role='group' aria-label='Bagian yang ditampilkan' className={`${chip} pointer-events-auto p-0.5 ${notice && !isDesktop ? 'hidden' : 'flex'}`}>
          {([[true, 'Pembuka'], [false, 'Isi']] as const).map(([value, label]) => (
            <button
              key={label} onClick={() => onShowCover(value)} aria-pressed={showCover === value}
              className={`min-h-11 rounded-full px-5 text-sm font-semibold ${showCover === value ? 'bg-pink-600 text-white' : 'text-gray-300 hover:text-white'}`}
            >
              {label}
            </button>
          ))}
        </div>
        {notice}
      </div>

      <div role='group' aria-label='Cara mengubah' className={`${chip} absolute bottom-4 left-4 z-10 p-0.5 ${sempit || ((selected || susun.pilihan) && !isDesktop) ? 'hidden' : 'flex'}`}>
        {([[false, PencilLine, 'Ubah'], [true, Move, 'Geser']] as const).map(([value, Ikon, label]) => (
          <button key={label} onClick={() => onGeser(value)} aria-pressed={geser === value} title={value ? 'Geser hiasan, tulisan, dan foto' : 'Klik untuk mengubah isinya'}
            className={`flex min-h-11 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold ${geser === value ? 'bg-pink-600 text-white' : 'text-gray-300 hover:text-white'}`}>
            <Ikon size={16} aria-hidden='true' /> {label}
          </button>
        ))}
      </div>

      {!geser && !sempit && message && !notice && (
        <p role='status' className={`${chip} pointer-events-none absolute bottom-20 left-1/2 z-10 flex w-max max-w-[calc(100%-2rem)] -translate-x-1/2 items-center gap-2 px-4 py-2.5 text-sm font-medium`}>
          <MousePointerClick size={18} className='flex-shrink-0 text-pink-400' aria-hidden='true' />
          {message}
        </p>
      )}

      {isDesktop && (
        <div role='group' aria-label='Ukuran tampilan' className={`${chip} absolute bottom-4 right-4 z-10 flex items-center`}>
          <button onClick={() => step(-1)} disabled={zoom === ZOOMS[0]} aria-label='Perkecil' className='flex h-11 w-11 items-center justify-center disabled:opacity-40'><Minus size={16} /></button>
          <button onClick={() => setZoom(1)} aria-label='Paskan ke layar' className='min-h-11 w-14 text-sm font-semibold tabular-nums'>{zoom === 1 ? 'Pas' : `${zoom * 100}%`}</button>
          <button onClick={() => step(1)} disabled={zoom === ZOOMS[ZOOMS.length - 1]} aria-label='Perbesar' className='flex h-11 w-11 items-center justify-center disabled:opacity-40'><Plus size={16} /></button>
        </div>
      )}
    </div>
  );
}
