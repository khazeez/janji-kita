'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { useEl } from './Elemen';

export interface Adegan3D {
  scene: Scene;
  camera: PerspectiveCamera;
  /** `detik` sejak mulai, `jalan` 0–1 sejauh mana wadahnya sudah digulir */
  gerak: (detik: number, jalan: number) => void;
  bersihkan: () => void;
}
export interface Panggung3D {
  renderer: WebGLRenderer;
  bangun: () => Adegan3D;
}

function sanggup() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    && !nav.connection?.saveData && !/2g|3g/.test(nav.connection?.effectiveType || '')
    && (nav.deviceMemory ?? 4) >= 4 && (nav.hardwareConcurrency ?? 4) >= 4
    && 'IntersectionObserver' in window;
}

interface Props {
  /** Dipanggil hanya di HP yang sanggup, jadi three.js tidak pernah diunduh di HP lama */
  muat: (kanvas: HTMLCanvasElement) => Promise<Panggung3D>;
  className: string;
  /** Kunci hiasan untuk editor */
  tanda: string;
  /** Tampilan CSS: selalu muncul lebih dulu, dan tetap dipakai kalau 3D tidak jadi */
  children: ReactNode;
}

/** Gambar 3D yang mundur sendiri ke versi CSS kalau HP-nya kewalahan. */
export default function Kanvas3D({ muat, className, tanda, children }: Props) {
  const kunci = useEl(tanda);
  const wadah = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const [hidup, setHidup] = useState(false);
  const [menyerah, setMenyerah] = useState(false);

  useEffect(() => {
    const box = wadah.current;
    const el = kanvas.current;
    if (menyerah || !box || !el || !sanggup()) return;
    let batal = false;
    let bongkar = () => {};

    muat(el).then(({ renderer, bangun }) => {
      if (batal) return renderer.dispose();
      const adegan = bangun();
      let frame = 0;
      let tampil = false;
      let rapat = Math.min(window.devicePixelRatio || 1, 1.5);
      let jumlah = 0;
      let total = 0;
      let lalu = 0;
      let detik = 0;

      const ukur = () => {
        const { clientWidth: w, clientHeight: h } = el.parentElement!;
        if (!w || !h) return;
        renderer.setPixelRatio(rapat);
        renderer.setSize(w, h, false);
        adegan.camera.aspect = w / h;
        adegan.camera.updateProjectionMatrix();
      };
      const gambar = (now: number) => {
        frame = requestAnimationFrame(gambar);
        const jeda = lalu ? now - lalu : 16;
        lalu = now;
        detik += Math.min(jeda, 50) / 1000;
        const r = box.getBoundingClientRect();
        const sisa = r.height - el.clientHeight;
        const jalan = sisa > 40 ? -r.top / sisa : -r.top / r.height;
        adegan.gerak(detik, Math.min(1, Math.max(0, jalan)));
        renderer.render(adegan.scene, adegan.camera);
        // Beberapa gambar pertama selalu lambat, jangan dihitung
        if (++jumlah > 15) total += Math.min(jeda, 200);
        if (jumlah === 75) {
          if (total / 60 > 38) {
            if (rapat > 1) { rapat = 1; ukur(); } else { setHidup(false); setMenyerah(true); }
          }
          jumlah = 14;
          total = 0;
        }
      };
      const jalankan = () => {
        cancelAnimationFrame(frame);
        lalu = 0;
        if (tampil && !document.hidden) frame = requestAnimationFrame(gambar);
      };
      const lihat = new IntersectionObserver(([e]) => { tampil = e.isIntersecting; jalankan(); });
      const besar = new ResizeObserver(ukur);
      const hilang = () => { setHidup(false); setMenyerah(true); };
      lihat.observe(box);
      besar.observe(el.parentElement!);
      document.addEventListener('visibilitychange', jalankan);
      el.addEventListener('webglcontextlost', hilang);
      ukur();
      setHidup(true);
      bongkar = () => {
        cancelAnimationFrame(frame);
        lihat.disconnect();
        besar.disconnect();
        document.removeEventListener('visibilitychange', jalankan);
        el.removeEventListener('webglcontextlost', hilang);
        adegan.bersihkan();
        renderer.dispose();
      };
    }).catch(() => { if (!batal) setMenyerah(true); });

    return () => { batal = true; bongkar(); };
  }, [muat, menyerah]);

  return (
    <div ref={wadah} {...kunci} className={className} data-3d={hidup || undefined} aria-hidden='true'>
      <div>
        {!hidup && children}
        {!menyerah && <canvas ref={kanvas} style={{ visibility: hidup ? 'visible' : 'hidden' }} />}
      </div>
    </div>
  );
}
