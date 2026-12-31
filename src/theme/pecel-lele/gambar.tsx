// Gambar spanduk warung tenda, digaya cat tangan: garis tebal, warna rata, dan satu sapuan terang

import { useEl } from '../kit/Elemen';

const INK = '#1b1b4b';

export const Lele = ({ className = '' }: { className?: string }) => (
  <svg {...useEl('h-lele')} className={className} viewBox='0 0 320 130' aria-hidden='true'>
    <g stroke={INK} strokeWidth='5' strokeLinejoin='round' strokeLinecap='round'>
      <path d='M246 66q34-34 62-40-14 24-10 40 0 20 14 40-36-8-66-32z' fill='#3d5a80' />
      <path d='M112 34q60-30 132 22l-8 12-124-16z' fill='#56789f' />
      <path d='M118 92q58 28 122-14l-8-10-108 10z' fill='#56789f' />
      <path d='M20 62Q28 30 74 26q52-2 96 12 50 14 84 26-38 22-84 30-54 10-96 4Q28 94 20 62z' fill='#4a6a92' />
      <path d='M22 70q26 14 66 14 80 2 150-18-34 20-76 28-50 8-90 2Q32 92 22 70z' fill='#f3e3b5' stroke='none' />
      <path d='M94 76q26 2 38 26-28 4-46-12z' fill='#ffb31a' />
      <path d='M88 30q16 30 0 62' fill='none' />
      <path d='M22 66q16 10 32 6' fill='none' />
      <path d='M28 54Q8 44 6 18M34 48Q26 26 38 6M28 76Q10 88 8 112M40 86q-4 18 8 34' fill='none' strokeWidth='4' />
    </g>
    <circle cx='58' cy='48' r='10' fill='#fff' stroke={INK} strokeWidth='4' /><circle cx='56' cy='49' r='4' fill={INK} />
    <path d='M108 42q50-6 104 16' fill='none' stroke='#9dbbdc' strokeWidth='6' strokeLinecap='round' />
    <g fill={INK}><circle cx='130' cy='60' r='3' /><circle cx='150' cy='66' r='3' /><circle cx='174' cy='62' r='3' /><circle cx='196' cy='68' r='3' /></g>
  </svg>
);

export const Ayam = () => (
  <svg {...useEl('h-ayam')} viewBox='0 0 140 140' aria-hidden='true'>
    <g stroke={INK} strokeWidth='5' strokeLinejoin='round' strokeLinecap='round'>
      <path d='M46 82Q16 78 10 40q14 6 20 14 0-22 12-34 6 16 8 28 8-12 20-16 0 26-6 42z' fill='#0a7d3c' />
      <path d='M66 112l-4 20m-8 0h16M86 112l4 20m-8 0h16' fill='none' stroke='#e8890c' />
      <path d='M36 78q14 10 34-2 14-10 16-38 14-10 28 2 8 46-12 66-22 18-46 6-16-10-20-34z' fill='#e0471d' />
      <path d='M88 36q12-14 26 2 6 18 2 38-12-10-16 2-8-12-18 0 6-18 6-42z' fill='#ffb31a' />
      <path d='M88 34q-6-16 6-18 2-12 12-6 10-6 12 6 8 4 0 18-16-10-30 0z' fill='#d3181f' />
      <path d='M114 44l18 6-18 8z' fill='#ffcc1a' /><path d='M108 60q12 4 6 18-12-2-6-18z' fill='#d3181f' />
      <path d='M46 80q20 18 40 0-4 24-20 24-16-4-20-24z' fill='#a92c10' />
    </g>
    <circle cx='103' cy='42' r='4' fill={INK} />
  </svg>
);

export const Bebek = () => (
  <svg {...useEl('h-bebek')} viewBox='0 0 140 140' aria-hidden='true'>
    <g stroke={INK} strokeWidth='5' strokeLinejoin='round' strokeLinecap='round'>
      <path d='M62 114l-4 18h-12M84 114l2 18H74' fill='none' stroke='#e8890c' />
      <path d='M8 66q18 4 30 10 20 2 34-8 12-8 6-24-4-22 16-28 24-2 26 20 0 14-8 24 12 46-26 56-60 8-78-50z' fill='#fff' />
      <path d='M118 30q18 2 18 10-8 8-22 4z' fill='#ffb31a' /><path d='M78 58q16 10 34 2' fill='none' stroke='#0a7d3c' strokeWidth='7' />
      <path d='M38 82q24 10 46-2-2 26-22 26-18-2-24-24z' fill='#dfe6f2' />
    </g>
    <circle cx='102' cy='30' r='4.5' fill={INK} />
  </svg>
);

/** Bangku plastik dan kaki tamu yang terlihat di bawah spanduk */
export const Kaki = () => (
  <svg {...useEl('h-kaki')} className='pl-kaki' viewBox='0 0 375 130' preserveAspectRatio='xMidYMax slice' aria-hidden='true'>
    <path d='M0 0h375v130H0z' fill='#ffb84a' /><path d='M0 0h375v40H0z' fill='#d9822b' opacity='.6' /><path d='M0 100h375v30H0z' fill='#4b4a5e' /><path d='M0 100h375v5H0z' fill='#2c2b40' />
    <g fill='#6b3b1e'><path d='M12 0h10v104H12zM353 0h10v104h-10z' /></g>
    <g fill='#d3181f'><path d='M62 34h62l8 72h-11l-5-50H70l-5 50H54z' /><path d='M66 70h54v7H66z' /></g>
    <g fill='#1766b5'><path d='M250 34h62l8 72h-11l-5-50h-46l-5 50h-11z' /><path d='M254 70h54v7h-54z' /></g>
    <g fill='#28305c'><path d='M80 0h26l4 84H94zM112 0h24l16 82-15 4z' /></g>
    <g fill='#7b4a2d'><path d='M246 40h13l-6 48h-13zM272 40h13l6 48h-13z' /></g><path d='M236 0h58l-4 48h-22l-3-22-4 22h-22z' fill='#8c2f6b' />
    <g fill='#c98a5c'><path d='M95 84h14l2 14h-17zM138 82l14-2 6 17-16 2zM240 88h13v10h-15zM278 88h13l3 10h-15z' /></g>
    <g fill='#1b1b4b'><path d='M90 97h30q4 0 4 7H90zM140 97h28q5 0 5 7h-33zM222 97h32v7h-36q0-6 4-7zM276 97h26q5 1 5 7h-31z' /></g>
    <g fill='#ffcc1a'><path d='M103 91l12 6-20 1zM152 90l10 7-18 1zM240 91l10 6h-19zM288 91l10 6h-19z' /></g>
  </svg>
);

/** Bagian dalam tenda: meja, sepiring lele, dan sambalnya */
export const Meja = () => (
  <svg {...useEl('h-meja')} className='pl-meja' viewBox='0 0 375 300' preserveAspectRatio='xMidYMax slice' aria-hidden='true'>
    <path d='M0 150h375v150H0z' fill='#1766b5' /><path d='M0 150h375v10H0z' fill='#0f4a88' />
    <g fill='#fff' opacity='.22'><path d='M0 180h375v12H0zM0 226h375v12H0zM0 272h375v12H0zM40 160h14v140H40zM118 160h14v140h-14zM243 160h14v140h-14zM321 160h14v140h-14z' /></g>
    <ellipse cx='188' cy='212' rx='138' ry='48' fill='#0f4a88' /><ellipse cx='188' cy='204' rx='138' ry='48' fill='#fff' stroke={INK} strokeWidth='5' /><ellipse cx='188' cy='203' rx='108' ry='34' fill='none' stroke='#1766b5' strokeWidth='4' />
    <g stroke={INK} strokeWidth='4' strokeLinejoin='round'>
      <path d='M96 200q20-26 60-20l70 8 48-20-8 24 14 18-50-4q-40 20-90 16-36-4-44-22z' fill='#b5651d' /><path d='M128 184q8 14 0 32M160 184l10 30M184 186l10 26M208 188l8 18' fill='none' />
      <circle cx='116' cy='196' r='4' fill='#fff' /><circle cx='262' cy='220' r='17' fill='#9be27a' /><circle cx='244' cy='230' r='15' fill='#bff09f' />
      <path d='M282 182q20-10 22 12-16 10-22-12z' fill='#0a7d3c' /><path d='M20 178h54q-2 34-27 34t-27-34z' fill='#6d6a75' /><ellipse cx='47' cy='178' rx='27' ry='9' fill='#d3181f' />
      <path d='M318 122h36l-5 62h-26z' fill='#e9a33c' /><path d='M319 134h34' /><ellipse cx='336' cy='122' rx='18' ry='6' fill='#fff' />
    </g>
  </svg>
);
