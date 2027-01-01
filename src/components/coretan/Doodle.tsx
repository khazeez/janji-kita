const PATHS = {
  panah: ['0 0 90 60', 'M4 8c14 30 38 42 74 40M62 34l17 14-20 9'],
  hati: ['0 0 48 44', 'M24 40C8 28 3 19 5 11 8 2 20 3 24 14 29 2 42 3 43 12c1 9-7 18-20 27'],
  bintang: ['0 0 50 50', 'M10 45 24 5l13 40L4 19l42-1L11 44'],
  lingkaran: ['0 0 200 90', 'M108 6C52 1 8 18 5 46c-3 28 50 40 104 37 52-3 88-20 86-45C193 14 140 2 76 10'],
  garis: ['0 0 200 16', 'M3 10C45 3 88 4 120 7s52 3 77-2M40 14c40-4 80-4 118-1'],
  sorak: ['0 0 60 50', 'M8 44 4 24M26 38 24 6M44 42 56 16'],
} as const;

/** Coretan kecil hiasan. Warnanya mengikuti warna teks. */
export default function Doodle({ name, className = '', stretch }: { name: keyof typeof PATHS; className?: string; stretch?: boolean }) {
  const [viewBox, d] = PATHS[name];
  return (
    <svg
      aria-hidden='true' viewBox={viewBox} preserveAspectRatio={stretch ? 'none' : undefined} fill='none' stroke='currentColor' strokeWidth={2.6}
      strokeLinecap='round' strokeLinejoin='round' className={`pointer-events-none overflow-visible ${className}`}
    >
      <path d={d} vectorEffect='non-scaling-stroke' />
    </svg>
  );
}
