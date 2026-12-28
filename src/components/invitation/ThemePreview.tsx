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
        <div className='relative rounded-[40px] border-[3px] border-gray-600/60 bg-black shadow-[0_0_80px_rgba(0,0,0,0.5),0_0_30px_rgba(236,72,153,0.06)]'>
          {/* Side buttons (left) */}
          <div className='absolute -left-[3px] top-[90px] w-[2.5px] h-[22px] bg-gray-600/80 rounded-l-sm' />
          <div className='absolute -left-[3px] top-[126px] w-[2.5px] h-[36px] bg-gray-600/80 rounded-l-sm' />
          <div className='absolute -left-[3px] top-[172px] w-[2.5px] h-[36px] bg-gray-600/80 rounded-l-sm' />
          {/* Side button (right — power) */}
          <div className='absolute -right-[3px] top-[148px] w-[2.5px] h-[44px] bg-gray-600/80 rounded-r-sm' />

          {/* Screen — fullscreen 360×740 */}
          <div className='w-[360px] h-[740px] rounded-[36px] overflow-hidden bg-black relative'>
            {children}

            {/* Dynamic Island (floating on screen) */}
            <div className='absolute top-[10px] left-1/2 -translate-x-1/2 w-[90px] h-[24px] bg-black rounded-full z-30 flex items-center justify-center'>
              <div className='w-[6px] h-[6px] rounded-full bg-gray-900 ring-1 ring-gray-800' />
            </div>

            {/* Home Indicator */}
            <div className='absolute bottom-[6px] left-1/2 -translate-x-1/2 w-[100px] h-[4px] bg-white/40 rounded-full z-30' />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Undangan di dalam bingkai HP. Ukurannya mengikuti wadahnya, jadi wadah harus punya tinggi. */
export default function ThemePreview({ data, startOpen = true }: { data: AllInvitationData; startOpen?: boolean }) {
  const Theme = getTheme(data.product?.productName) || getTheme('Glasses')!;
  return (
    <DevicePreview>
      {/* key: tema menyimpan posisi pembukanya sendiri, jadi dipasang ulang saat mode berganti */}
      <Theme key={String(startOpen)} data={data} isEditorMode startOpen={startOpen} />
    </DevicePreview>
  );
}
