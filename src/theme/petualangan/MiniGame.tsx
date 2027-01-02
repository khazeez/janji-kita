'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

const W = 180;
const H = 130;
const GROUND = 108;
const GOAL = 5;
const HERO_X = 32;

const COLORS: Record<string, string> = {
  h: '#5f3a2c', s: '#ffccaa', e: '#1d2b53', r: '#ff004d', b: '#29adff', y: '#ffec27', o: '#ffa300', g: '#008751', w: '#fff1e8',
};
const HERO = ['..hhhhh.', '.hhhhhhh', '.hssess.', '.ssssss.', '..ssss..', '.rrrrrr.', 's.rrrr.s', '..rrrr..', '..bbbb..'];
const LEGS = [['..b..b..', '.bb..bb.'], ['...bb...', '..bb.bb.']];
const STAR = ['...yy...', '...yy...', 'yyyyyyyy', '.yyoyyo.', '..yyyy..', '.yy..yy.', '.y....y.'];
const BUSH = ['...gg...', '.gggggg.', 'ggwggggg', 'gggggwgg', 'gggggggg'];

const SCALE = 2;
function sprite(g: CanvasRenderingContext2D, rows: string[], x: number, y: number) {
  rows.forEach((row, j) => [...row].forEach((c, i) => {
    if (c === '.') return;
    g.fillStyle = COLORS[c];
    g.fillRect(Math.round(x) + i * SCALE, Math.round(y) + j * SCALE, SCALE, SCALE);
  }));
}

/** Lari dan lompat mengumpulkan 5 bintang. Tidak bisa kalah: menabrak semak hanya memperlambat. */
export default function MiniGame({ onWin }: { onWin: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const jumpRef = useRef(false);
  const [stars, setStars] = useState(0);
  const onWinRef = useRef(onWin);
  onWinRef.current = onWin;

  const jump = useCallback(() => {
    jumpRef.current = true;
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space' && e.code !== 'ArrowUp') return;
      if (e.target instanceof HTMLButtonElement) return; // spasi di tombol tetap berarti menekan tombol
      e.preventDefault();
      jump();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [jump]);

  useEffect(() => {
    const g = canvasRef.current?.getContext('2d');
    if (!g) return;
    let frame = 0;
    let last = performance.now();
    let y = 0; // tinggi lompatan
    let velocity = 0;
    let distance = 0;
    let stumble = 0;
    let count = 0;
    let winTimer: ReturnType<typeof setTimeout> | undefined;
    let things = [
      { kind: 'star', x: 150, high: false }, { kind: 'bush', x: 235, high: false }, { kind: 'star', x: 310, high: true },
    ];
    const sky = Array.from({ length: 22 }, (_, i) => ({ x: (i * 53) % W, y: (i * 29) % 78 }));

    const tick = (now: number) => {
      // Waktu frame pertama bisa sedikit lebih awal dari saat permainan dipasang
      const dt = Math.min(Math.max(now - last, 0) / 1000, 0.05);
      last = now;
      stumble = Math.max(0, stumble - dt);
      const speed = (count >= GOAL ? 0 : 74) * (stumble ? 0.45 : 1);
      distance += speed * dt;
      if (jumpRef.current && y === 0) velocity = 172;
      jumpRef.current = false;
      y = Math.max(0, y + velocity * dt);
      velocity = y === 0 ? 0 : velocity - 430 * dt;

      const top = GROUND - 22 - y;
      things = things.filter((t) => {
        t.x -= speed * dt;
        const ty = t.kind === 'bush' ? GROUND - 10 : t.high ? GROUND - 52 : GROUND - 24;
        const hit = t.x < HERO_X + 13 && t.x + 14 > HERO_X + 2 && ty < top + 22 && ty + 12 > top;
        if (hit && t.kind === 'star') {
          count += 1;
          setStars(count);
          if (count >= GOAL) winTimer = setTimeout(() => onWinRef.current(), 900);
          return false;
        }
        if (hit && !stumble) stumble = 0.6;
        return t.x > -20;
      });
      const furthest = Math.max(0, ...things.map((t) => t.x));
      if (furthest < W + 20) {
        const bush = Math.random() < 0.4;
        things.push({ kind: bush ? 'bush' : 'star', x: furthest + 70 + Math.random() * 40, high: Math.random() < 0.5 });
      }

      g.fillStyle = '#1d2b53';
      g.fillRect(0, 0, W, H);
      g.fillStyle = '#83769c';
      sky.forEach((p) => g.fillRect((p.x - distance * 0.15 % W + W) % W | 0, p.y, 1, 1));
      g.fillStyle = '#7e2553';
      for (let i = 0; i < 5; i++) {
        const x = ((i * 52 - distance * 0.35) % 260 + 260) % 260 - 50;
        for (let s = 0; s < 6; s++) g.fillRect(Math.round(x) + s * 5, GROUND - 6 - s * 5, 60 - s * 10, 5);
      }
      g.fillStyle = '#008751';
      g.fillRect(0, GROUND, W, 5);
      g.fillStyle = '#ab5236';
      g.fillRect(0, GROUND + 5, W, H - GROUND);
      g.fillStyle = '#5f574f';
      for (let i = 0; i < 9; i++) g.fillRect((((i * 24 - distance) % 216) + 216) % 216 - 12 | 0, GROUND + 9 + (i % 3) * 4, 5, 2);
      things.forEach((t) => (t.kind === 'bush'
        ? sprite(g, BUSH, t.x, GROUND - 10)
        : sprite(g, STAR, t.x, (t.high ? GROUND - 52 : GROUND - 24) + Math.round(Math.sin(now / 200)))));
      if (!stumble || Math.floor(now / 80) % 2) {
        const step = y > 0 || count >= GOAL ? 0 : Math.floor(distance / 7) % 2;
        sprite(g, [...HERO, ...LEGS[step]], HERO_X, top);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(winTimer);
    };
  }, []);

  return (
    <div className='pe-game'>
      <p role='status'>{stars >= GOAL ? 'Hebat! Undangan terbuka…' : `Bintang ${stars}/${GOAL}`}</p>
      <canvas ref={canvasRef} width={W} height={H} onPointerDown={jump} aria-label='Permainan: lompat untuk mengumpulkan bintang' role='img' />
      <button type='button' className='k-button' onPointerDown={jump} onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && jump()}>
        Lompat
      </button>
    </div>
  );
}
