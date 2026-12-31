'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import { MoveDiagonal2, RotateCw } from 'lucide-react';
import {
  cariEl, dasarGeser, hiasanTema, layarKanvas, LB, letakDi, menutupiTulisan, pilihanDi, samaPilihan, skalaLayar, ubahGeseran, ubahTempelan, type Pilihan, type PilihanGeser,
} from '@/lib/kanvasSusun';
import type { Susunan } from '@/lib/susunan';

interface Props {
  wrap: RefObject<HTMLDivElement | null>;
  susunan: Susunan;
  tema: string;
  pilihan?: Pilihan;
  /** `titik`: tempat yang diklik, untuk menemukan isiannya */
  onPilih: (p?: Pilihan, titik?: { x: number; y: number }) => void;
  /** Klik dua kali: langsung mengetik */
  onKetik: () => void;
  onUbah: (ubah: (s: Susunan) => Susunan) => void;
  onHapus: () => void;
  onMenutupi: (menutupi: boolean) => void;
}

type Cara = 'geser' | 'ukur' | 'putar';
interface Gerakan {
  cara: Cara;
  p: Exclude<Pilihan, { jenis: 'bagian' }>;
  el: HTMLElement;
  /** Yang ditulisi gaya sementara: titik tempelan, atau elemen temanya sendiri */
  sasaran: HTMLElement;
  dasar: { x: number; y: number; skala: number; putar: number };
  skala: number;
  jari: Map<number, { x: number; y: number }>;
  mulai: { x: number; y: number };
  pusat: { x: number; y: number };
  cubit?: { jarak: number; sudut: number; k: number; r: number };
  gulung: HTMLElement | null;
  gulungAwal: number;
  bergerak: boolean;
  dx: number;
  dy: number;
  k: number;
  r: number;
}

const DEKAT = 5;
const bulat = (derajat: number) => ((derajat + 540) % 360) - 180;

/** Kotak pilihan di atas kanvas: geser, ubah ukuran, dan putar dengan mouse atau jari */
export default function SusunKanvas({ wrap, susunan, tema, pilihan, onPilih, onKetik, onUbah, onHapus, onMenutupi }: Props) {
  const kotak = useRef<HTMLDivElement>(null);
  const tegak = useRef<HTMLDivElement>(null);
  const datar = useRef<HTMLDivElement>(null);
  const gerakan = useRef<Gerakan | null>(null);
  const kini = useRef({ susunan, tema, pilihan, onPilih, onKetik, onUbah, onHapus });
  kini.current = { susunan, tema, pilihan, onPilih, onKetik, onUbah, onHapus };

  // Kotaknya mengikuti elemen yang terpilih, termasuk saat digulir atau beranimasi
  useEffect(() => {
    if (!pilihan) return;
    let frame = 0;
    const ikuti = () => {
      frame = requestAnimationFrame(ikuti);
      const layar = layarKanvas();
      const el = layar && cariEl(layar, pilihan);
      const box = kotak.current;
      if (!box || !wrap.current) return;
      const r = el?.getBoundingClientRect();
      const lihat = layar?.getBoundingClientRect();
      const tampak = !!r && !!lihat && r.width > 0 && r.bottom > lihat.top && r.top < lihat.bottom;
      // Yang hampir setinggi layar tetap bisa dilewati saat menggulir dengan jari
      if (r && lihat) box.style.setProperty('--sentuh', r.height > lihat.height * 0.55 ? 'pan-y' : 'none');
      box.style.visibility = tampak ? 'visible' : 'hidden';
      if (!tampak) return;
      const asal = wrap.current.getBoundingClientRect();
      const [kiri, atas] = [r.left - asal.left - 4, r.top - asal.top - 4];
      Object.assign(box.style, { transform: `translate(${kiri}px, ${atas}px)`, width: `${r.width + 8}px`, height: `${r.height + 8}px` });
    };
    ikuti();
    return () => cancelAnimationFrame(frame);
  }, [pilihan, wrap]);

  // Diperiksa setelah gambarnya selesai ditata
  useEffect(() => {
    const cek = setTimeout(() => {
      const layar = layarKanvas();
      const el = layar && pilihan && cariEl(layar, pilihan);
      const tempelan = pilihan?.jenis === 'tempel' && susunan.tempelan.find((t) => t.id === pilihan.id);
      const hasil = !!el && !(tempelan && tempelan.belakang) && (pilihan?.jenis === 'tempel' || (pilihan?.jenis === 'geser' && !hiasanTema(pilihan) && susunan.geseran.some((g) => (g.x || g.y || g.skala) && g.tema === tema && g.bagian === pilihan.bagian && g.el === pilihan.el)))
        && menutupiTulisan(layar, el);
      onMenutupi(hasil);
    }, 350);
    return () => clearTimeout(cek);
  }, [pilihan, susunan, tema, onMenutupi]);

  const garis = (el: HTMLDivElement | null, letak?: number, arah?: 'x' | 'y') => {
    if (!el) return;
    el.style.visibility = letak === undefined ? 'hidden' : 'visible';
    if (letak !== undefined && wrap.current) {
      const asal = wrap.current.getBoundingClientRect();
      el.style.transform = arah === 'x' ? `translateX(${letak - asal.left}px)` : `translateY(${letak - asal.top}px)`;
    }
  };

  const tulis = (g: Gerakan) => {
    const { dasar, sasaran } = g;
    sasaran.style.translate = `${dasar.x * LB + g.dx}px ${dasar.y * LB + g.dy}px`;
    sasaran.style.scale = String(dasar.skala * g.k);
    sasaran.style.rotate = `${dasar.putar + g.r}deg`;
  };

  const hitung = useCallback(() => {
    const g = gerakan.current;
    const layar = layarKanvas();
    if (!g || !layar) return;
    const titik = [...g.jari.values()];
    const tengah = { x: titik.reduce((n, t) => n + t.x, 0) / titik.length, y: titik.reduce((n, t) => n + t.y, 0) / titik.length };
    const gulir = (g.gulung?.scrollTop || 0) - g.gulungAwal;

    if (g.cara === 'geser') {
      let gx = tengah.x - g.mulai.x;
      let gy = tengah.y - g.mulai.y;
      if (titik.length === 1) {
        // Menempel ke sumbu tengah halaman, dan ke tengah elemen lain di bagian yang sama
        const cx = g.pusat.x + gx;
        const cy = g.pusat.y + gy;
        const lihat = layar.getBoundingClientRect();
        const bagian = g.el.closest('[data-susun]');
        const lain = [...(bagian?.querySelectorAll<HTMLElement>('[data-tempel], [data-geser]') || [])]
          .filter((e) => !e.contains(g.el) && !g.el.contains(e)).slice(0, 40).map((e) => e.getBoundingClientRect()).filter((r) => r.width);
        const box = bagian?.getBoundingClientRect();
        const xs = [lihat.left + lihat.width / 2, ...lain.map((r) => r.left + r.width / 2)];
        const ys = [...(box ? [box.top + box.height / 2] : []), ...lain.map((r) => r.top + r.height / 2)];
        const x = xs.find((n) => Math.abs(n - cx) < DEKAT);
        const y = ys.find((n) => Math.abs(n - cy) < DEKAT);
        if (x !== undefined) gx += x - cx;
        if (y !== undefined) gy += y - cy;
        garis(tegak.current, x, 'x');
        garis(datar.current, y, 'y');
      }
      g.dx = gx / g.skala;
      g.dy = gy / g.skala + gulir;
      if (titik.length > 1 && g.cubit) {
        const [a, b] = titik;
        g.k = g.cubit.k * Math.hypot(b.x - a.x, b.y - a.y) / g.cubit.jarak;
        g.r = g.cubit.r + (Math.atan2(b.y - a.y, b.x - a.x) - g.cubit.sudut) * 180 / Math.PI;
      }
    } else if (g.cara === 'ukur') {
      const jauh = (t: { x: number; y: number }) => Math.max(Math.hypot(t.x - g.pusat.x, t.y - g.pusat.y), 8);
      g.k = jauh(tengah) / jauh(g.mulai);
    } else {
      const sudut = (t: { x: number; y: number }) => Math.atan2(t.y - g.pusat.y, t.x - g.pusat.x) * 180 / Math.PI;
      const akhir = g.dasar.putar + sudut(tengah) - sudut(g.mulai);
      const tegakLurus = Math.round(akhir / 45) * 45;
      g.r = (Math.abs(akhir - tegakLurus) < 4 ? tegakLurus : akhir) - g.dasar.putar;
    }
    tulis(g);
  }, []);

  const selesai = useCallback((batal = false) => {
    const g = gerakan.current;
    const layar = layarKanvas();
    gerakan.current = null;
    garis(tegak.current);
    garis(datar.current);
    if (!g) return;
    const { susunan: s, tema: t, onUbah: ubah } = kini.current;
    let hasil: ((s: Susunan) => Susunan) | undefined;
    if (layar && g.bergerak && !batal) {
      if (g.p.jenis === 'tempel') {
        const { id } = g.p;
        const lama = s.tempelan.find((x) => x.id === id);
        const titik = g.sasaran.getBoundingClientRect();
        // Dilepas di bagian lain berarti pindah ke bagian itu
        const letak = g.dx || g.dy ? letakDi(layar, titik.left, titik.top) : null;
        const k = Math.min(Math.max(g.k, 4 / (lama?.lebar || 30)), 150 / (lama?.lebar || 30));
        if (lama) {
          hasil = (now) => ubahTempelan(now, id, {
            ...letak, lebar: lama.lebar * k, putar: bulat(g.dasar.putar + g.r), ...(lama.ukuran && { ukuran: Math.min(Math.max(lama.ukuran * k, 2.5), 30) }),
          });
        }
      } else {
        const { p, dasar } = g;
        hasil = (now) => ubahGeseran(now, t, p, {
          x: dasar.x + g.dx / LB, y: dasar.y + g.dy / LB,
          ...((g.k !== 1 || dasar.skala !== 1) && { skala: Math.min(Math.max(dasar.skala * g.k, 0.3), 3) }), putar: bulat(dasar.putar + g.r),
        });
      }
    }
    // Gaya sementara dilepas bersamaan dengan gaya tetapnya terpasang, supaya tidak berkedip
    if (hasil) flushSync(() => ubah(hasil));
    if (g.p.jenis === 'tempel') {
      const putar = kini.current.susunan.tempelan.find((x) => x.id === (g.p as { id: string }).id)?.putar;
      Object.assign(g.sasaran.style, { translate: '', scale: '', rotate: putar ? `${putar}deg` : '' });
    } else Object.assign(g.sasaran.style, { translate: '', scale: '', rotate: '' });
  }, []);

  const mulai = useCallback((e: PointerEvent | React.PointerEvent, p: Pilihan, cara: Cara) => {
    if (p.jenis === 'bagian') return;
    const layar = layarKanvas();
    const el = layar && cariEl(layar, p);
    if (!layar || !el) return;
    const { susunan: s, tema: t } = kini.current;
    const r = el.getBoundingClientRect();
    const tempelan = p.jenis === 'tempel' ? s.tempelan.find((x) => x.id === p.id) : undefined;
    const gulung = layar.querySelector<HTMLElement>('.tema-frame');
    gerakan.current = {
      cara, p, el, sasaran: p.jenis === 'tempel' ? el.parentElement! : el,
      dasar: p.jenis === 'tempel' ? { x: 0, y: 0, skala: 1, putar: tempelan?.putar || 0 } : dasarGeser(layar, s, t, p),
      skala: skalaLayar(layar), jari: new Map([[e.pointerId, { x: e.clientX, y: e.clientY }]]),
      mulai: { x: e.clientX, y: e.clientY }, pusat: { x: r.left + r.width / 2, y: r.top + r.height / 2 },
      gulung, gulungAwal: gulung?.scrollTop || 0, bergerak: false, dx: 0, dy: 0, k: 1, r: 0,
    };
  }, []);

  const pilihDi = useCallback((x: number, y: number) => {
    const layar = layarKanvas();
    if (!layar) return;
    kini.current.onPilih(pilihanDi(layar, x, y)[0], { x, y });
  }, []);

  useEffect(() => {
    const area = wrap.current;
    if (!area) return;
    let frame = 0;
    let terakhir = { x: 0, y: 0, geser: false };

    // Menggulir sendiri saat ditarik ke tepi atas atau bawah layar
    const gulir = () => {
      frame = requestAnimationFrame(gulir);
      const g = gerakan.current;
      const layar = layarKanvas();
      if (!g?.bergerak || g.cara !== 'geser' || g.jari.size > 1 || !g.gulung || !layar) return;
      const { y } = [...g.jari.values()][0];
      const lihat = layar.getBoundingClientRect();
      const laju = y < lihat.top + 45 ? -7 : y > lihat.bottom - 45 ? 7 : 0;
      if (!laju) return;
      const lama = g.gulung.scrollTop;
      g.gulung.scrollTop += laju;
      if (g.gulung.scrollTop !== lama) hitung();
    };

    const turun = (e: PointerEvent) => {
      if (e.button) return;
      const sasaran = e.target as HTMLElement;
      const g = gerakan.current;
      if (g && e.pointerType === 'touch') { // jari kedua: cubit untuk ukuran dan putaran
        if (g.jari.size > 1 || g.cara !== 'geser') return;
        g.jari.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const [a, b] = [...g.jari.values()];
        g.cubit = { jarak: Math.max(Math.hypot(b.x - a.x, b.y - a.y), 20), sudut: Math.atan2(b.y - a.y, b.x - a.x), k: g.k, r: g.r };
        // Titik acuannya pindah ke tengah dua jari tanpa membuat gambarnya melompat
        g.mulai = { x: (a.x + b.x) / 2 - g.dx * g.skala, y: (a.y + b.y) / 2 - g.dy * g.skala };
        g.bergerak = true;
        return;
      }
      const gagang = sasaran.closest<HTMLElement>('[data-gagang]')?.dataset.gagang as Cara | undefined;
      const { pilihan: p } = kini.current;
      if (gagang && p) {
        e.preventDefault();
        mulai(e, p, gagang);
      } else if (e.pointerType === 'mouse') {
        const layar = layarKanvas();
        const baru = layar && layar.contains(sasaran) ? pilihanDi(layar, e.clientX, e.clientY)[0] : undefined;
        if (baru) {
          e.preventDefault();
          mulai(e, baru, 'geser');
        }
      }
    };
    const pindah = (e: PointerEvent) => {
      const g = gerakan.current;
      const jari = g?.jari.get(e.pointerId);
      if (!g || !jari) return;
      Object.assign(jari, { x: e.clientX, y: e.clientY });
      if (!g.bergerak) {
        if (Math.hypot(e.clientX - g.mulai.x, e.clientY - g.mulai.y) < 4) return;
        g.bergerak = true;
        if (!samaPilihan(g.p, kini.current.pilihan)) kini.current.onPilih(g.p);
      }
      hitung();
    };
    const naik = (e: PointerEvent) => {
      const g = gerakan.current;
      if (!g?.jari.has(e.pointerId)) return;
      terakhir = { x: e.clientX, y: e.clientY, geser: g.bergerak };
      selesai(e.type === 'pointercancel');
    };
    const klik = (e: MouseEvent) => {
      const layar = layarKanvas();
      const diKotak = !!(e.target as Element).closest('[data-gagang]');
      if (!layar || !(layar.contains(e.target as Node) || diKotak)) return;
      e.preventDefault();
      e.stopPropagation();
      if (terakhir.geser && Math.hypot(e.clientX - terakhir.x, e.clientY - terakhir.y) < 2) {
        terakhir.geser = false;
        return;
      }
      if (e.detail === 2) kini.current.onKetik();
      else if (e.detail === 1) pilihDi(e.clientX, e.clientY);
    };
    const tekan = (e: KeyboardEvent) => {
      const { pilihan: p, susunan: s, tema: t, onUbah: ubah, onHapus: hapus } = kini.current;
      const aktif = document.activeElement;
      if (!p || p.jenis === 'bagian' || (aktif && (/^(INPUT|TEXTAREA|SELECT)$/.test(aktif.tagName) || aktif.closest('[data-panel-pilihan]'))) || e.ctrlKey || e.metaKey) return;
      const langkah = e.shiftKey ? 2.5 : 0.5;
      const arah = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (arah) {
        e.preventDefault();
        const [x, y] = arah.map((n) => n * langkah);
        const layar = layarKanvas();
        if (p.jenis === 'tempel') ubah((now) => ({ ...now, tempelan: now.tempelan.map((i) => (i.id === p.id ? { ...i, x: i.x + x, y: i.y + y } : i)) }));
        else if (layar) {
          const dasar = dasarGeser(layar, s, t, p);
          ubah((now) => ubahGeseran(now, t, p, { ...dasar, x: dasar.x + x, y: dasar.y + y }));
        }
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        hapus();
      }
    };
    const tahan = (e: Event) => e.preventDefault(); // gambar bawaan browser tidak ikut terseret
    frame = requestAnimationFrame(gulir);
    area.addEventListener('pointerdown', turun, true);
    area.addEventListener('click', klik, true);
    area.addEventListener('dragstart', tahan);
    window.addEventListener('pointermove', pindah);
    window.addEventListener('pointerup', naik);
    window.addEventListener('pointercancel', naik);
    window.addEventListener('keydown', tekan);
    return () => {
      cancelAnimationFrame(frame);
      area.removeEventListener('pointerdown', turun, true);
      area.removeEventListener('click', klik, true);
      area.removeEventListener('dragstart', tahan);
      window.removeEventListener('pointermove', pindah);
      window.removeEventListener('pointerup', naik);
      window.removeEventListener('pointercancel', naik);
      window.removeEventListener('keydown', tekan);
      selesai(true);
    };
  }, [hitung, mulai, pilihDi, selesai, wrap]);

  const gagang = 'pointer-events-auto absolute flex h-11 w-11 touch-none items-center justify-center';
  const bulatan = 'flex h-7 w-7 items-center justify-center rounded-full bg-[#fff] text-[#e0166f] shadow-[0_0_0_2px_#e0166f]';
  return (
    <>
      <div ref={tegak} aria-hidden='true' style={{ visibility: 'hidden' }} className='pointer-events-none absolute left-0 top-0 z-10 h-full w-px bg-[#e0166f]' />
      <div ref={datar} aria-hidden='true' style={{ visibility: 'hidden' }} className='pointer-events-none absolute left-0 top-0 z-10 h-px w-full bg-[#e0166f]' />
      {pilihan?.jenis === 'bagian' && <div ref={kotak} aria-hidden='true' style={{ visibility: 'hidden' }} className='pointer-events-none absolute left-0 top-0 z-10 border-2 border-dashed border-[#e0166f]' />}
      {pilihan && pilihan.jenis !== 'bagian' && (
        <div ref={kotak} data-kotak style={{ visibility: 'hidden' }} className='pointer-events-none absolute left-0 top-0 z-10 rounded-md border-2 border-[#e0166f]'>
          <div data-gagang='geser' className='pointer-events-auto absolute inset-0 cursor-move' style={{ touchAction: 'var(--sentuh, none)' }} />
          <div data-gagang='putar' className={`${gagang} -top-11 left-1/2 -translate-x-1/2 cursor-grab`}><span className={bulatan}><RotateCw size={15} /></span></div>
          <div data-gagang='ukur' className={`${gagang} -bottom-5 -right-5 cursor-nwse-resize`}><span className={bulatan}><MoveDiagonal2 size={15} /></span></div>
        </div>
      )}
    </>
  );
}
