'use client';

import React from 'react';
import { getTheme } from '@/theme/registry';
import type { AllInvitationData } from '@/types/interface';

function DevicePreview({ children }: { children: React.ReactNode }) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [scale, setScale] = React.useState(0.85);

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateScale = () => {
      const containerH = container.clientHeight;
      const containerW = container.clientWidth;
      // Bingkai = layar 360x740 + garis tepi 3px
      const frameW = 366;
      const frameH = 746;
      const scaleH = (containerH - 24) / frameH;
      const scaleW = (containerW - 24) / frameW;
      setScale(Math.min(scaleH, scaleW, 1));
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(container);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className='flex items-center justify-center w-full h-full overflow-hidden'
    >
      <div
        className='flex-shrink-0'
        style={{
          transform: `scale(${scale})`,
          transformOrigin: 'center center',
        }}
      >
        {/* Fullscreen phone frame — no bezel */}
        <div data-frame className='relative rounded-[40px] border-[3px] border-gray-600/60 bg-black shadow-[0_0_80px_rgba(0,0,0,0.5),0_0_30px_rgba(236,72,153,0.06)]'>
          {/* Side buttons (left) */}
          <div className='absolute -left-[3px] top-[90px] w-[2.5px] h-[22px] bg-gray-600/80 rounded-l-sm' />
          <div className='absolute -left-[3px] top-[126px] w-[2.5px] h-[36px] bg-gray-600/80 rounded-l-sm' />
          <div className='absolute -left-[3px] top-[172px] w-[2.5px] h-[36px] bg-gray-600/80 rounded-l-sm' />
          {/* Side button (right — power) */}
          <div className='absolute -right-[3px] top-[148px] w-[2.5px] h-[44px] bg-gray-600/80 rounded-r-sm' />

          {/* transform: elemen `fixed` di tema ikut layar HP ini. --screen: tinggi layarnya, pengganti 100vh. */}
          <div
            className='w-[360px] h-[740px] rounded-[36px] overflow-hidden bg-black relative'
            style={{ transform: 'translateZ(0)', '--screen': '740px' } as React.CSSProperties}
          >
            {children}

          </div>
        </div>
      </div>
    </div>
  );
}

export type PreviewPart = 'top' | 'event' | 'gallery' | 'gift';

interface Props {
  data: AllInvitationData;
  startOpen?: boolean;
  /** Bagian yang sedang diedit; pratinjau bergulir ke sana */
  part?: PreviewPart;
}

/** Undangan di dalam bingkai HP. Ukurannya mengikuti wadahnya, jadi wadah harus punya tinggi. */
export default function ThemePreview({ data, startOpen = true, part }: Props) {
  const Theme = getTheme(data.product?.productName) || getTheme('Glasses')!;
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!part || !startOpen) return;
    // Hanya menggulir layar HP-nya. scrollIntoView ikut menggeser halaman editor.
    const timer = setTimeout(() => {
      const target = ref.current?.querySelector<HTMLElement>(`[data-bagian='${part}']`);
      let box = target?.parentElement;
      while (box && box !== ref.current && !/auto|scroll/.test(getComputedStyle(box).overflowY)) box = box.parentElement;
      if (part === 'top') {
        ref.current?.querySelectorAll<HTMLElement>('*').forEach((el) => el.scrollTop > 0 && el.scrollTo({ top: 0, behavior: 'smooth' }));
      } else if (target && box && box !== ref.current) {
        const scale = box.getBoundingClientRect().height / box.offsetHeight || 1;
        const offset = (target.getBoundingClientRect().top - box.getBoundingClientRect().top) / scale;
        box.scrollTo({ top: box.scrollTop + offset - 90, behavior: 'smooth' });
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [part, startOpen]);

  return (
    <div ref={ref} className='h-full w-full'>
      <DevicePreview>
        {/* key: tema menyimpan posisi pembukanya sendiri, jadi dipasang ulang saat mode berganti */}
        <Theme key={String(startOpen)} data={data} isEditorMode startOpen={startOpen} />
      </DevicePreview>
    </div>
  );
}
