'use client';

import React from 'react';
import { getTheme } from '@/theme/registry';
import { scrollToTarget } from '@/lib/canvasHit';
import type { AllInvitationData } from '@/types/interface';

const SCREEN_W = 360;
const SCREEN_H = 740;
const BORDER = 3;

interface DeviceProps {
  children: React.ReactNode;
  /** 1 = seluruh bingkai muat di wadahnya */
  zoom?: number;
  /** Tanpa bingkai: lebar undangan mengikuti wadah, dan tingginya mengisi wadah */
  fill?: boolean;
}

function DevicePreview({ children, zoom = 1, fill = false }: DeviceProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [size, setSize] = React.useState({ width: 330, height: 653 });

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const update = () => setSize({ width: container.clientWidth, height: container.clientHeight });
    update();
    const ro = new ResizeObserver(update);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  // Tinggi satu layar penuh di tema tidak ikut menciut saat panel terbuka
  const tallest = React.useRef(0);
  if (fill) {
    const scale = Math.min(size.width / SCREEN_W, 1.2) || 1;
    const height = Math.round(size.height / scale);
    tallest.current = Math.max(tallest.current, height);
    return (
      <div ref={containerRef} className='flex h-full w-full justify-center overflow-hidden'>
        <div style={{ width: SCREEN_W * scale }} className='flex-shrink-0'>
          <div
            data-frame data-layar className='relative overflow-hidden bg-black'
            style={{ width: SCREEN_W, height, transform: `scale(${scale})`, transformOrigin: '0 0', '--screen': `${tallest.current}px`, '--layar': `${tallest.current}px` } as React.CSSProperties}
          >
            {children}
          </div>
        </div>
      </div>
    );
  }

  const frameW = SCREEN_W + BORDER * 2;
  const frameH = SCREEN_H + BORDER * 2;
  const scale = Math.max(Math.min((size.height - 24) / frameH, (size.width - 24) / frameW, 1), 0.1) * zoom;
  return (
    <div ref={containerRef} className={`flex h-full w-full ${zoom > 1 ? 'overflow-auto' : 'overflow-hidden'}`}>
      <div className='m-auto flex-shrink-0' style={{ width: frameW * scale, height: frameH * scale }}>
        {/* Fullscreen phone frame — no bezel */}
        <div
          data-frame
          className='relative rounded-[40px] border-[3px] border-gray-600/60 bg-black shadow-[0_0_80px_rgba(0,0,0,0.5),0_0_30px_rgba(236,72,153,0.06)]'
          style={{ width: frameW, height: frameH, transform: `scale(${scale})`, transformOrigin: '0 0' }}
        >
          {/* Side buttons (left) */}
          <div className='absolute -left-[3px] top-[90px] w-[2.5px] h-[22px] bg-gray-600/80 rounded-l-sm' />
          <div className='absolute -left-[3px] top-[126px] w-[2.5px] h-[36px] bg-gray-600/80 rounded-l-sm' />
          <div className='absolute -left-[3px] top-[172px] w-[2.5px] h-[36px] bg-gray-600/80 rounded-l-sm' />
          {/* Side button (right — power) */}
          <div className='absolute -right-[3px] top-[148px] w-[2.5px] h-[44px] bg-gray-600/80 rounded-r-sm' />

          {/* transform: elemen `fixed` di tema ikut layar HP ini. --screen: tinggi layarnya, pengganti 100vh. */}
          <div
            data-layar
            className='w-[360px] h-[740px] rounded-[36px] overflow-hidden bg-black relative'
            style={{ transform: 'translateZ(0)', '--screen': `${SCREEN_H}px` } as React.CSSProperties}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export type PreviewPart = 'top' | 'event' | 'gallery' | 'story' | 'gift';

interface Props extends Omit<DeviceProps, 'children'> {
  data: AllInvitationData;
  startOpen?: boolean;
  /** Bagian yang sedang diedit; pratinjau bergulir ke sana */
  part?: PreviewPart;
}

/** Undangan di dalam bingkai HP. Ukurannya mengikuti wadahnya, jadi wadah harus punya tinggi. */
export default function ThemePreview({ data, startOpen = true, part, zoom, fill }: Props) {
  const Theme = getTheme(data.product?.productName) || getTheme('Glasses')!;
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!part || !startOpen) return;
    const timer = setTimeout(() => {
      const screen = ref.current?.querySelector('[data-layar]');
      if (!screen) return;
      if (part === 'top') {
        screen.querySelectorAll<HTMLElement>('*').forEach((el) => el.scrollTop > 0 && el.scrollTo({ top: 0, behavior: 'smooth' }));
      } else {
        const target = screen.querySelector(`[data-bagian='${part}']`);
        if (target) scrollToTarget(screen, target, 'start');
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [part, startOpen]);

  return (
    <div ref={ref} className='h-full w-full'>
      <DevicePreview zoom={zoom} fill={fill}>
        {/* key: tema menyimpan posisi pembukanya sendiri, jadi dipasang ulang saat mode berganti */}
        <Theme key={String(startOpen)} data={data} isEditorMode startOpen={startOpen} />
      </DevicePreview>
    </div>
  );
}
