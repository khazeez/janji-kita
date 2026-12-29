'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { preload } from 'react-dom';
import { Pause, Play, RotateCcw, Send } from 'lucide-react';
import ThemeCover from '@/components/catalogue/ThemeCover';
import './HowItWorks.css';

const STEPS = [
  { title: 'Tulis acaranya', text: 'Nama, tanggal, dan tempat. Itu saja dulu, fotonya bisa menyusul.' },
  { title: 'Pilih temanya', text: 'Namamu langsung tampil di contohnya. Berubah pikiran? Tinggal ganti.' },
  { title: 'Bayar kalau sudah cocok', text: 'Sekali Rp150.000 lewat QRIS, undangannya langsung aktif.' },
  { title: 'Sebar, tunggu kabarnya', text: 'Kirim lewat WhatsApp. Siapa yang datang, kami yang hitung.' },
];

/** Animasi masuk satu elemen: nama keyframe, jeda, dan lamanya (detik) */
const play = (name: string, delay = 0, duration?: number): CSSProperties => ({
  animationName: `ck-${name}`, animationDelay: `${delay}s`, ...(duration && { animationDuration: `${duration}s` }),
});

const paper = 'kertas-asli border-2 border-(--tinta) bg-(--lembar) text-(--tinta)';

function WriteScene() {
  const rows = [
    { text: 'Budi & Siti', style: 'top-14 text-4xl', delay: 0.5 },
    { text: 'Minggu, 11 Juli 2027', style: 'top-[7.25rem] text-xl', delay: 1.72 },
    { text: 'Gedung Melati', style: 'top-[9.75rem] text-xl', delay: 2.95 },
  ];
  return (
    <div className={`absolute left-10 top-8 h-56 w-50 -rotate-2 ${paper}`} style={play('muncul')}>
      <p className='absolute left-6 top-6 text-xs text-(--redup)'>Undangan</p>
      {rows.map((row) => (
        <p key={row.text} className={`judul absolute left-6 whitespace-nowrap leading-none ${row.style}`}>
          {row.text}
          <span className='ck-a ck-tutup absolute -inset-1.5 bg-(--lembar)' style={{ animationDelay: `${row.delay}s` }} />
        </p>
      ))}
      <svg viewBox='0 0 32 32' className='ck-a ck-pena absolute left-6 top-12 h-9 w-9' fill='#ffe75e' stroke='#1d2b6b' strokeWidth='2' strokeLinejoin='round'>
        <path d='M3 29 6 20 23 3l6 6-17 17z' /><path d='m19 7 6 6M3 29l4-1.5L4.5 25z' fill='#1d2b6b' />
      </svg>
    </div>
  );
}

function ThemeScene() {
  const others = [
    { name: 'Jawa', src: '/images/tema/jawa.webp', move: 'translate(-86px, 12px) rotate(-10deg)', peek: true },
    { name: 'Aurora', src: '/images/tema/aurora.webp', move: 'translate(86px, 12px) rotate(10deg)', peek: false },
  ];
  const card = 'h-42 w-28 overflow-hidden border-4 border-[#fff] bg-[#fff] shadow-md';
  return (
    <>
      {others.map((theme) => (
        <div key={theme.name} className='absolute left-21 top-15' style={{ transform: theme.move, ...play('kipas', 0.2) }}>
          <div className='ck-a' style={theme.peek ? play('lirik', 1.3, 0.7) : undefined}>
            <div className={`ck-a opacity-50 ${card}`} style={play('redup', 3.3)}><ThemeCover name={theme.name} src={theme.src} /></div>
          </div>
        </div>
      ))}
      <div className='absolute left-21 top-15' style={{ transform: 'translateY(-6px) scale(1.12)', ...play('terpilih', 3.2) }}>
        <div className={card}><ThemeCover name='Beludru' src='/images/tema/beludru.webp' /></div>
        <svg viewBox='0 0 140 196' className='absolute -inset-3.5 h-49 w-35' fill='none' stroke='#e60076' strokeWidth='4'>
          <path className='ck-a' pathLength={1} strokeDasharray={1} style={play('lingkar', 3.5, 0.8)} d='M22 14C62 2 108 4 128 16c9 40 8 120 0 164-34 12-84 11-116 2C2 132 3 58 14 10' />
        </svg>
      </div>
      <div className='ck-jari absolute left-31 top-32 h-10 w-10 rounded-full border-2 border-(--tinta) bg-pink-600/40' />
    </>
  );
}

function PayScene() {
  return (
    <>
      <div className='absolute left-3 top-11' style={play('geser-kiri', 0.1)}>
        <div className='ck-a' style={play('goyang', 3.1, 0.35)}>
          <div className='h-48 w-32 -rotate-3 overflow-hidden border-4 border-[#fff] bg-[#fff] shadow-md'>
            <ThemeCover name='Beludru' src='/images/tema/beludru.webp' />
          </div>
        </div>
        <p
          className='ck-a judul absolute -left-1 top-28 whitespace-nowrap border-4 border-pink-600 bg-[#fffefa] px-3 pb-1 pt-2 text-4xl leading-none text-pink-600'
          style={{ transform: 'rotate(-12deg)', ...play('cap', 2.8, 0.4) }}
        >
          Aktif!
        </p>
      </div>
      <div className={`absolute right-2 top-9 w-30 p-3 text-center ${paper}`} style={{ transform: 'rotate(4deg)', ...play('struk', 0.4, 0.7) }}>
        <p className='text-sm font-bold'>QRIS</p>
        <div className='relative mx-auto mt-2 w-22'>
          <svg viewBox='0 0 11 11' className='h-22 w-22' fill='#1d2b6b' shapeRendering='crispEdges'>
            <path d='M0 0h3v3H0zM8 0h3v3H8zM0 8h3v3H0zM4 0h1v2H4zM6 1h1v2H6zM4 3h2v1H4zM0 4h2v1H0zM3 5h1v2H3zM5 5h2v1H5zM8 4h1v2H8zM10 4h1v1h-1zM0 6h1v1H0zM6 7h1v1H6zM4 8h1v3H4zM8 7h3v1H8zM6 9h2v1H6zM9 9h1v2H9zM6 10h1v1H6z' />
            <path fill='#fffefa' d='M1 1h1v1H1zM9 1h1v1H9zM1 9h1v1H1z' />
          </svg>
          <span className='ck-a ck-pindai absolute -inset-x-2 top-0 h-1 rounded-full bg-pink-600' />
        </div>
        <p className='judul mt-3 text-xl leading-none'>Rp150.000</p>
      </div>
    </>
  );
}

function SendScene() {
  const replies = [
    { name: 'Bu Rina', text: 'Datang berdua ya!', place: 'left-0 top-7 -rotate-3', x: '-90px', y: '-125px', delay: 1.1 },
    { name: 'Pak Ahmad', text: 'Siap, saya hadir', place: 'right-0 top-2 rotate-2', x: '85px', y: '-145px', delay: 1.5 },
    { name: 'Dewi', text: 'Yah, lagi di luar kota', place: 'right-0 top-21 -rotate-1', x: '80px', y: '-70px', delay: 1.9 },
  ];
  return (
    <>
      <div className='absolute left-19 top-37 h-28 w-32 overflow-hidden border-2 border-(--tinta) bg-[#fff]' style={play('masuk-amplop', 0, 1)}>
        <ThemeCover name='Beludru' src='/images/tema/beludru.webp' />
      </div>
      <svg viewBox='0 0 176 104' className='absolute left-13 top-43 h-26 w-44' fill='#ffdce7' stroke='#1d2b6b' strokeWidth='2.5' strokeLinejoin='round' strokeLinecap='round'>
        <path d='M2 2 85 46q3 2 6 0L174 2l-1 99q-85 2-170 0Z' /><path d='M4 100 60 34M172 100 116 34' fill='none' />
      </svg>
      {replies.map((reply) => (
        <div key={reply.name}>
          <Send
            size={26} className='ck-a ck-terbang absolute left-32 top-44 fill-(--lembar) text-(--tinta)'
            style={{ '--x': reply.x, '--y': reply.y, animationDelay: `${reply.delay}s` } as CSSProperties}
          />
          <div className={`absolute ${reply.place}`}>
            <p className={`ck-a coret px-3 py-1.5 text-xs ${paper}`} style={play('muncul', reply.delay + 0.85, 0.45)}>
              <span className='block font-semibold text-pink-600'>{reply.name}</span>{reply.text}
            </p>
          </div>
        </div>
      ))}
      <p
        className='judul absolute left-15 top-58 w-40 whitespace-nowrap border-2 border-[#1d2b6b] bg-[#ffe75e] pb-1 pt-2 text-center text-2xl leading-none text-[#1d2b6b]'
        style={{ transform: 'rotate(-4deg)', ...play('cap', 3.5, 0.4) }}
      >
        3 orang datang
      </p>
    </>
  );
}

const SCENES = [WriteScene, ThemeScene, PayScene, SendScene];

/** Tutorial singkat: empat adegan yang berjalan sendiri, bisa dijeda atau dipilih */
export default function HowItWorks() {
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const [done, setDone] = useState(false);
  const [seen, setSeen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const Scene = SCENES[step];

  // Baru diputar saat terlihat, jadi tidak ada adegan yang terlewat di bawah layar
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      for (const name of ['beludru', 'jawa', 'aurora']) preload(`/images/tema/${name}.webp`, { as: 'image' });
      setSeen(true);
    }, { threshold: 0.4 });
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);

  const go = (next: number) => {
    setStep(next);
    setRun((n) => n + 1);
    setPaused(false);
    setDone(false);
  };
  const finish = () => (step < STEPS.length - 1 ? go(step + 1) : setDone(true));
  const [ControlIcon, control] = done ? [RotateCcw, 'Putar lagi'] : paused ? [Play, 'Lanjutkan'] : [Pause, 'Jeda'];

  return (
    <section id='cara' className={`menyusul scroll-mt-16 overflow-hidden px-5 py-20 sm:px-8 lg:py-28 ${paused || !seen ? 'ck-jeda' : ''}`}>
      <div className='mx-auto max-w-6xl'>
      <h2 className='judul mb-10 max-w-3xl text-balance text-4xl leading-[1.1] md:mb-14 md:text-6xl'>
        Dari kertas kosong sampai <span className='stabilo'>tamunya bilang datang</span>
      </h2>
      <div className='grid gap-5 md:grid-cols-[1fr_19rem] md:items-center md:gap-10 lg:grid-cols-[1fr_24rem]'>
        <div ref={stage} aria-hidden='true' className='bg-(--lembar) relative h-74 overflow-hidden coret md:h-96'>
          <div key={run} className='ck absolute left-1/2 top-1 -ml-35 h-72 w-70 md:top-11 md:scale-125'>
            <Scene />
          </div>
        </div>
        <ol>
          {STEPS.map((item, i) => (
            <li key={item.title}>
              <button
                onClick={() => go(i)} aria-current={i === step ? 'step' : undefined}
                className='relative w-full py-3 text-left focus-visible:outline-2 focus-visible:outline-pink-600'
              >
                <span className={`judul block text-2xl leading-tight transition-colors ${i === step ? 'text-pink-700' : ''}`}>
                  {i + 1}. {item.title}
                </span>
                <span className={`mt-1 text-(--redup) md:block ${i === step ? 'block' : 'hidden'}`}>{item.text}</span>
                <span className='absolute inset-x-0 bottom-0 h-0.5 bg-(--garis)'>
                  {i === step && <span key={run} onAnimationEnd={finish} className='ck-waktu block h-full bg-pink-600' />}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className='mt-8 flex items-center gap-3'>
        <Link href='/create' className='tombol inline-flex min-h-14 items-center bg-pink-600 px-8 text-lg font-semibold text-white'>Bikin undangan</Link>
        <button
          onClick={() => (done ? go(0) : setPaused(!paused))}
          className='flex min-h-11 items-center gap-2 px-3 font-semibold underline-offset-4 hover:underline motion-reduce:hidden'
        >
          <ControlIcon size={16} aria-hidden='true' /> {control}
        </button>
      </div>
      </div>
    </section>
  );
}
