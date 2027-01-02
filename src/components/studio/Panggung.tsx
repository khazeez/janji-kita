'use client';

import { memo, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as Tekan, type ReactNode, type Ref } from 'react';
import { Minus, MousePointerSquareDashed, Plus } from 'lucide-react';
import { flushSync } from 'react-dom';
import { toast } from 'sonner';
import type { BagianKanvas, Dokumen, Elemen, Foto } from '@/lib/dokumen';
import { batas, bulat, denganGrup, gabung, pindahBagian, putaran, putarkan, skalakan, tempel, tepi, ubahBagian, ubahElemen, ubahUkuran, type Kotak } from '@/lib/studio';
import Bagian from '@/kanvas/Bagian';
import { lb } from '@/kanvas/bentuk';
import { tinggiIkutIsi } from '@/kanvas/Elemen';
import { geserTurun, tambahanTinggi } from '@/kanvas/geser';
import type { IsiKanvas } from '@/kanvas/Fungsi';
import BilahCepat from './BilahCepat';
import { SERET_ELEMEN, SERET_FOTO, useStudio, type ElemenBaru, type FotoDipilih, type Titik } from './konteks';
import './studio.css';

/** Lebar undangan di kanvas sebelum diperbesar, seukuran HP pada umumnya */
const LEBAR = 390;
type Tinggi = Record<string, number>;
type Ubah = (d: Dokumen) => Dokumen;

export interface PegangPanggung {
  /** Titik tengah layar yang terlihat, di bagian aktif */
  tengah: () => Titik;
  gulirKe: (bagian: string, elemen?: string) => void;
  /** Kotak elemen di layar, sudah termasuk tinggi tulisannya */
  kotak: (b: BagianKanvas, e: Elemen) => Kotak & { putar?: number };
  ketik: (id: string) => void;
}

interface Props {
  ref: Ref<PegangPanggung>;
  onTekanBagian: (id: string) => void;
  onDuaKali: (e: Elemen) => 'ketik' | void;
  onBerkas: (file: File, titik: Titik, bingkai?: string) => void;
  kaki?: ReactNode;
}

const Seksi = memo(function Seksi({ bagian, isi, onUkur, ketik, children, aktif, seret }: {
  bagian: BagianKanvas; isi: IsiKanvas; onUkur: (id: string, t: Tinggi) => void; ketik?: { id: string; isian: ReactNode }; children?: ReactNode; aktif: boolean; seret: boolean;
}) {
  const ukur = useCallback((t: Tinggi) => onUkur(bagian.id, t), [bagian.id, onUkur]);
  return (
    <div className='st-seksi' data-seksi={bagian.id} data-aktif={aktif || undefined} data-seret={seret || undefined} data-sembunyi={bagian.sembunyi || undefined}>
      <Bagian bagian={bagian} isi={isi} onUkur={ukur} ketik={ketik} />
      {children}
    </div>
  );
});

/** Mengetik langsung di kanvas. Isinya dipegang browser selama diketik, jadi kursornya tidak meloncat. */
function Pengetik({ awal, onUbah, onSelesai }: { awal: string; onUbah: (isi: string) => void; onSelesai: () => void }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!;
    el.textContent = awal;
    el.contentEditable = 'plaintext-only';
    if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true';
    el.focus({ preventScroll: true });
    getSelection()?.selectAllChildren(el);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- nilai awal saja
  }, []);
  return (
    <span
      ref={ref} className='st-ketik' role='textbox' aria-multiline='true' aria-label='Tulisan' suppressContentEditableWarning
      onPointerDown={(e) => e.stopPropagation()}
      onInput={(e) => onUbah(e.currentTarget.innerText.replace(/\n$/, ''))}
      onPaste={(e) => {
        e.preventDefault();
        document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
      }}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Escape') onSelesai();
      }}
      onBlur={onSelesai}
    />
  );
}

/** Menggeser foto di dalam bingkainya. `dx, dy` dalam satuan halaman. */
function geserFoto(foto: Foto, e: Kotak & { putar?: number }, dx: number, dy: number, rasio: number): Foto {
  const a = (-((e.putar || 0) + (foto.putar || 0)) * Math.PI) / 180;
  const [x, y] = [(dx * Math.cos(a) - dy * Math.sin(a)) * (foto.balikx ? -1 : 1), (dx * Math.sin(a) + dy * Math.cos(a)) * (foto.baliky ? -1 : 1)];
  const miring = foto.putar === 90 || foto.putar === 270;
  const [l, t] = miring ? [e.t, e.l] : [e.l, e.t];
  const lebih = (foto.utuh ? l / t > rasio : l / t < rasio) ? [t * rasio, t] : [l, l / rasio];
  const ke = (titik: number, geser: number, sisa: number) => (Math.abs(sisa) < 0.1 ? titik : bulat(Math.min(100, Math.max(0, titik - (geser / sisa) * 100))));
  return { ...foto, x: ke(foto.x, x, lebih[0] * foto.zoom - l), y: ke(foto.y, y, lebih[1] * foto.zoom - t) };
}

export default function Panggung({ ref, onTekanBagian, onDuaKali, onBerkas, kaki }: Props) {
  const s = useStudio();
  const { dok, aktif, terpilih, pilih, ubah, isi, potong, setPotong, isDesktop } = s;
  const wadah = useRef<HTMLDivElement>(null);
  const kertas = useRef<HTMLDivElement>(null);
  const [pas, setPas] = useState(0);
  const [tinggiIsi, setTinggiIsi] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [tinggi, setTinggi] = useState<Record<string, Tinggi>>({});
  const [hidup, setHidup] = useState<Dokumen>();
  const [garis, setGaris] = useState<{ x?: number; y?: number }>({});
  const [marka, setMarka] = useState<Kotak>();
  const [info, setInfo] = useState('');
  const [gerak, setGerak] = useState<'' | 'geser' | 'lain'>('');
  const [ketikId, setKetikId] = useState<string>();
  const [banyak, setBanyak] = useState(false);
  const [tuju, setTuju] = useState<string>();
  /** Bagian yang baru diklik, supaya pilihannya muncul */
  const [diketuk, setDiketuk] = useState<string>();
  const skala = (pas || 1) * zoom;
  const satuan = (LEBAR * skala) / 100;
  const tampil = hidup || dok;

  // Penangan gerakan hidup lebih lama dari satu render, jadi membaca nilai terakhir dari sini
  const kini = useRef({ dok, aktif, terpilih, satuan, tinggi, isi });
  kini.current = { dok, aktif, terpilih, satuan, tinggi, isi };

  useEffect(() => {
    const [w, k] = [wadah.current!, kertas.current!];
    const ukur = () => {
      setPas(Math.min((w.clientWidth - (isDesktop ? 64 : 20)) / LEBAR, isDesktop ? 1.1 : 1.6));
      setTinggiIsi(k.offsetHeight);
    };
    ukur();
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(w);
    pengamat.observe(k);
    return () => pengamat.disconnect();
  }, [isDesktop]);

  const catat = useCallback((id: string, t: Tinggi) => setTinggi((lama) => ({ ...lama, [id]: t })), []);
  const kotak = useCallback((b: BagianKanvas, e: Elemen) => {
    const t = kini.current.tinggi[b.id] || {};
    return { x: e.x, y: e.y + geserTurun(e, b.elemen, t), l: e.l, t: tinggiIkutIsi(e) ? t[e.id] ?? e.t : e.t, putar: e.putar };
  }, []);
  const seksi = (id: string) => kertas.current?.querySelector<HTMLElement>(`[data-seksi="${id}"]`);
  /** Titik layar ke satuan halaman, dihitung dari atas bagiannya */
  const titikDi = useCallback((x: number, y: number, id?: string): Titik => {
    const semua = [...kertas.current!.querySelectorAll<HTMLElement>('[data-seksi]')];
    const el = (id && semua.find((n) => n.dataset.seksi === id)) || semua.find((n) => { const r = n.getBoundingClientRect(); return y >= r.top && y < r.bottom; }) || (y < semua[0].getBoundingClientRect().top ? semua[0] : semua.at(-1)!);
    const r = el.getBoundingClientRect();
    return { bagian: el.dataset.seksi!, x: (x - r.left) / kini.current.satuan, y: (y - r.top) / kini.current.satuan };
  }, []);

  useImperativeHandle(ref, () => ({
    kotak,
    tengah: () => {
      const r = wadah.current!.getBoundingClientRect();
      const b = kini.current.aktif;
      const t = titikDi(r.left + r.width / 2, r.top + r.height / 2, b.id);
      const sisa = b.tinggi + tambahanTinggi(b, kini.current.tinggi[b.id] || {});
      return { bagian: b.id, x: 50, y: Math.min(Math.max(t.y, Math.min(20, sisa / 2)), Math.max(sisa - 20, sisa / 2)) };
    },
    gulirKe: (bagian, elemen) => {
      const el = (elemen && kertas.current?.querySelector(`[data-el="${elemen}"]`)) || seksi(bagian);
      const w = wadah.current;
      if (!el || !w) return;
      const [a, b] = [el.getBoundingClientRect(), w.getBoundingClientRect()];
      if (elemen && a.top > b.top + 40 && a.bottom < b.bottom - 40) return;
      w.scrollTo({ top: w.scrollTop + a.top - b.top - (elemen ? Math.max(24, (b.height - a.height) / 2) : 24), behavior: 'smooth' });
    },
    ketik: (id) => setKetikId(id),
  }), [kotak, titikDi]);

  /** Satu gerakan dari menekan sampai melepas. Selama bergerak hanya kanvas yang digambar ulang; riwayat bertambah sekali saat dilepas. */
  const mulai = (ev: Tekan, jenis: 'geser' | 'lain', hitung: (dx: number, dy: number, e: PointerEvent) => Ubah | void, opsi: { ketuk?: (e: PointerEvent) => void; lepas?: (e: PointerEvent) => void } = {}) => {
    const w = wadah.current!;
    const awal = { x: ev.clientX, y: ev.clientY, kiri: w.scrollLeft, atas: w.scrollTop };
    const id = ev.pointerId;
    let akhir = ev.nativeEvent, bergerak = false, bingkai = 0, ubahan: Ubah | void;
    const gambar = () => {
      const r = w.getBoundingClientRect();
      // Mendekati tepi: kanvasnya ikut bergulir
      const tarik = akhir.clientY > r.bottom - 36 ? 9 : akhir.clientY < r.top + 36 ? -9 : 0;
      if (tarik && jenis === 'geser') w.scrollTop += tarik;
      ubahan = hitung((akhir.clientX - awal.x + w.scrollLeft - awal.kiri) / kini.current.satuan, (akhir.clientY - awal.y + w.scrollTop - awal.atas) / kini.current.satuan, akhir);
      setHidup(ubahan ? ubahan(kini.current.dok) : undefined);
      bingkai = tarik && jenis === 'geser' ? requestAnimationFrame(gambar) : 0;
    };
    const pindah = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      akhir = e;
      if (!bergerak && Math.hypot(e.clientX - awal.x, e.clientY - awal.y) < (e.pointerType === 'mouse' ? 3 : 6)) return;
      if (!bergerak) setGerak(jenis);
      bergerak = true;
      bingkai ||= requestAnimationFrame(gambar);
    };
    const beres = (e?: PointerEvent) => {
      window.removeEventListener('pointermove', pindah);
      window.removeEventListener('pointerup', lepas);
      window.removeEventListener('pointercancel', batal);
      window.removeEventListener('keydown', escape, true);
      cancelAnimationFrame(bingkai);
      if (e && bergerak) {
        akhir = e;
        gambar();
        cancelAnimationFrame(bingkai);
        if (ubahan) ubah(ubahan);
      }
      setHidup(undefined);
      setGaris({});
      setInfo('');
      setGerak('');
    };
    const lepas = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      beres(e);
      if (bergerak) opsi.lepas?.(e);
      else opsi.ketuk?.(e);
    };
    const batal = (e: PointerEvent) => { if (e.pointerId === id) beres(); };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      beres();
    };
    window.addEventListener('pointermove', pindah);
    window.addEventListener('pointerup', lepas);
    window.addEventListener('pointercancel', batal);
    window.addEventListener('keydown', escape, true);
  };

  /** Tepi dan tengah yang bisa ditempeli: halaman, lalu elemen lain di bagian yang sama */
  const garisBantu = (b: BagianKanvas, kecuali: string[]) => {
    const lain = b.elemen.filter((e) => !kecuali.includes(e.id) && !e.sembunyi).map((e) => batas(kotak(b, e)));
    const tinggiBagian = b.tinggi + tambahanTinggi(b, kini.current.tinggi[b.id] || {});
    return { x: [0, 50, 100, ...lain.flatMap((k) => tepi(k.x, k.l))], y: [0, tinggiBagian / 2, tinggiBagian, ...lain.flatMap((k) => tepi(k.y, k.t))] };
  };
  const dekat = () => 5 / kini.current.satuan;

  const seret = (ev: Tekan, b: BagianKanvas, elemen: Elemen[], ketuk: (e: PointerEvent) => void) => {
    const bisa = elemen.filter((e) => !e.kunci);
    const id = bisa.map((e) => e.id);
    if (!id.length) return mulai(ev, 'lain', () => {}, { ketuk });
    const asal = gabung(bisa.map((e) => batas(kotak(b, e))));
    const bantu = garisBantu(b, id);
    mulai(ev, 'geser', (dx, dy, e) => {
      if (e.shiftKey) { if (Math.abs(dx) > Math.abs(dy)) dy = 0; else dx = 0; }
      const bebas = e.ctrlKey || e.metaKey;
      const [sx, sy] = bebas ? [{ geser: 0 }, { geser: 0 }] : [tempel(tepi(asal.x + dx, asal.l), bantu.x, dekat()), tempel(tepi(asal.y + dy, asal.t), bantu.y, dekat())];
      setGaris({ x: 'garis' in sx ? sx.garis as number : undefined, y: 'garis' in sy ? sy.garis as number : undefined });
      const [gx, gy] = [dx + sx.geser, dy + sy.geser];
      return (d) => ubahElemen(d, id, (x) => ({ x: bulat(x.x + gx), y: bulat(x.y + gy) }));
    }, {
      ketuk,
      lepas: (e) => {
        // Dilepas di atas bagian lain: pindah ke sana, letaknya di layar tetap
        const ke = titikDi(e.clientX, e.clientY).bagian;
        if (ke === b.id) return;
        const [a, c] = [seksi(b.id), seksi(ke)];
        if (!a || !c) return;
        if (kini.current.dok.bagian.find((x) => x.id === ke)?.kunci) {
          toast.info('Bagian tujuannya dikunci. Buka kuncinya dulu.');
          const semula = new Map(bisa.map((x) => [x.id, { x: x.x, y: x.y }]));
          return ubah((d) => ubahElemen(d, id, (x) => semula.get(x.id)!));
        }
        const dy = (a.getBoundingClientRect().top - c.getBoundingClientRect().top) / kini.current.satuan;
        ubah((d) => pindahBagian(d, id, ke, dy), 'pindah-bagian');
        pilih(id, ke);
      },
    });
  };

  const ukurUlang = (ev: Tekan, sx: number, sy: number) => {
    ev.stopPropagation();
    const { aktif: b, terpilih: el } = kini.current;
    const bisa = el.filter((e) => !e.kunci);
    const bantu = garisBantu(b, bisa.map((e) => e.id));
    if (bisa.length > 1) {
      const asal = gabung(bisa.map((e) => batas(kotak(b, e))));
      const [ox, oy] = [sx > 0 ? asal.x : asal.x + asal.l, sy > 0 ? asal.y : asal.y + asal.t];
      const turun = new Map(bisa.map((e) => [e.id, kotak(b, e).y - e.y]));
      return mulai(ev, 'lain', (dx, dy) => {
        const k = ubahUkuran(asal, sx, sy, dx, dy, true).l / asal.l;
        return (d) => ubahElemen(d, bisa.map((e) => e.id), (e) => skalakan(e, k, ox, oy - turun.get(e.id)!));
      });
    }
    const e = bisa[0];
    const asal = kotak(b, e);
    const turun = asal.y - e.y;
    const ikutHuruf = e.jenis === 'teks' || e.jenis === 'fungsi';
    mulai(ev, 'lain', (dx, dy, p) => {
      const rasio = !!(sx && sy) && (ikutHuruf || !p.shiftKey);
      if (!asal.putar && !p.ctrlKey && !p.metaKey) {
        const gx = sx ? tempel([(sx > 0 ? asal.x + asal.l : asal.x) + dx], bantu.x, dekat()) : { geser: 0 };
        const gy = sy && !rasio ? tempel([(sy > 0 ? asal.y + asal.t : asal.y) + dy], bantu.y, dekat()) : { geser: 0 };
        setGaris({ x: gx.garis, y: gy.garis });
        dx += gx.geser;
        dy += gy.geser;
      }
      const k = ubahUkuran(asal, sx, sy, dx, dy, rasio);
      setInfo(ikutHuruf && rasio ? `Huruf ${Math.round(((e as { ukuran: number }).ukuran * k.l * 10) / asal.l) / 10}` : `${Math.round(k.l)} × ${Math.round(k.t)}`);
      return (d) => ubahElemen(d, [e.id], () => ({
        x: bulat(k.x), y: bulat(k.y - turun), l: bulat(k.l), ...(!ikutHuruf && { t: bulat(k.t) }),
        ...(ikutHuruf && rasio && { ukuran: bulat(((e as { ukuran: number }).ukuran * k.l) / asal.l), ...(e.jenis === 'fungsi' && { t: bulat((e.t * k.l) / asal.l) }) }),
      } as Partial<Elemen>));
    });
  };

  const putar = (ev: Tekan) => {
    ev.stopPropagation();
    const { aktif: b, terpilih: el } = kini.current;
    const bisa = el.filter((e) => !e.kunci);
    const k = bisa.length > 1 ? gabung(bisa.map((e) => batas(kotak(b, e)))) : kotak(b, bisa[0]);
    const [ox, oy] = [k.x + k.l / 2, k.y + k.t / 2];
    const turun = new Map(bisa.map((e) => [e.id, [kotak(b, e).y - e.y, kotak(b, e).t]]));
    const sudut = (x: number, y: number) => { const t = titikDi(x, y, b.id); return (Math.atan2(t.y - oy, t.x - ox) * 180) / Math.PI; };
    const awal = sudut(ev.clientX, ev.clientY);
    const dasar = bisa.length > 1 ? 0 : bisa[0].putar || 0;
    mulai(ev, 'lain', (_dx, _dy, p) => {
      let hasil = putaran(dasar + sudut(p.clientX, p.clientY) - awal);
      const bulatan = p.shiftKey ? 15 : 45;
      const terdekat = Math.round(hasil / bulatan) * bulatan;
      if (p.shiftKey || Math.abs(hasil - terdekat) < 3) hasil = terdekat;
      hasil = Math.round(hasil);
      setInfo(`${hasil}°`);
      return (d) => ubahElemen(d, bisa.map((e) => e.id), (e) => {
        const [dy, t] = turun.get(e.id)!;
        const r = putarkan({ ...e, y: e.y + dy, t }, hasil - dasar, ox, oy);
        return { ...r, y: bulat(r.y - dy), putar: r.putar || undefined };
      });
    });
  };

  const geserPotong = (ev: Tekan, e: Elemen) => {
    ev.stopPropagation();
    const foto = (e.jenis === 'bingkai' || e.jenis === 'gambar') && e.foto;
    const img = kertas.current?.querySelector<HTMLImageElement>(`[data-el="${e.id}"] img`);
    if (!foto || !img?.naturalHeight) return;
    const wadahFoto = e.jenis === 'bingkai' && e.bentuk === 'polaroid' ? { ...e, l: e.l * 0.88, t: e.t * 0.78 } : e;
    mulai(ev, 'lain', (dx, dy) => {
      const baru = geserFoto(foto, wadahFoto, dx, dy, img.naturalWidth / img.naturalHeight);
      return (d) => ubahElemen(d, [e.id], () => ({ foto: baru }));
    });
  };

  const ubahTinggi = (ev: Tekan) => {
    ev.stopPropagation();
    const b = kini.current.aktif;
    mulai(ev, 'lain', (_dx, dy) => {
      let t = Math.min(1500, Math.max(20, b.tinggi + dy));
      const isiBawah = Math.max(0, ...b.elemen.map((e) => { const k = batas(kotak(b, e)); return k.y + k.t; }));
      const g = tempel([t], [200, isiBawah, isiBawah + 10], dekat());
      t = bulat(t + g.geser);
      setInfo(`Tinggi ${Math.round(t)}`);
      return (d) => ubahBagian(d, b.id, (x) => ({ ...x, tinggi: t }));
    });
  };

  const ketukan = useRef({ id: '', at: 0 });
  /** Elemen teratas di titik ini. Dengan Alt: yang ada di bawah pilihan sekarang. */
  const diTitik = (x: number, y: number, bawah: boolean) => {
    const semua = document.elementsFromPoint(x, y).flatMap((n) => { const el = n.closest<HTMLElement>('[data-el]'); return el && kertas.current!.contains(el) ? [el] : []; });
    const unik = [...new Set(semua)];
    const urut = bawah ? unik.findIndex((n) => kini.current.terpilih.some((t) => t.id === n.dataset.el)) + 1 : 0;
    const el = unik[urut % Math.max(unik.length, 1)];
    const b = el && kini.current.dok.bagian.find((i) => i.id === el.closest<HTMLElement>('[data-seksi]')!.dataset.seksi);
    return b && { b, e: b.elemen.find((i) => i.id === el.dataset.el)! };
  };
  const ketuk = (ev: PointerEvent) => {
    const kena = diTitik(ev.clientX, ev.clientY, ev.altKey);
    if (!kena || kena.b.kunci) {
      const id = kena?.b.id || titikDi(ev.clientX, ev.clientY).bagian;
      onTekanBagian(id);
      setDiketuk(id);
      return;
    }
    setDiketuk(undefined);
    const { b, e } = kena;
    const dua = ketukan.current.id === e.id && Date.now() - ketukan.current.at < 400;
    ketukan.current = { id: e.id, at: Date.now() };
    const sekarang = kini.current.aktif.id === b.id ? kini.current.terpilih.map((t) => t.id) : [];
    if (ev.shiftKey || ev.ctrlKey || ev.metaKey || banyak) {
      const grup = denganGrup(b.elemen, [e.id]);
      return pilih(sekarang.includes(e.id) ? sekarang.filter((i) => !grup.includes(i)) : [...sekarang, ...grup], b.id);
    }
    if (dua) {
      ketukan.current.at = 0;
      // Anggota kelompok: klik dua kali memilih satu anggotanya dulu
      if (e.grup && sekarang.length > 1) return pilih([e.id], b.id);
      if (e.kunci) return;
      // flushSync: papan ketik di iPhone hanya terbuka kalau fokusnya terjadi di dalam ketukan ini
      if (onDuaKali(e) === 'ketik') flushSync(() => setKetikId(e.id));
      return;
    }
    if (!(sekarang.length === 1 && sekarang[0] === e.id)) pilih(denganGrup(b.elemen, [e.id]), b.id);
  };

  const tekan = (ev: Tekan) => {
    if (!ev.isPrimary || ev.button !== 0 || !kertas.current) return;
    const sasaran = ev.target as HTMLElement;
    if (ketikId) return; // menekan di luar mengakhiri ketikan
    if (potong && !sasaran.closest('.st-potong')) setPotong(undefined);
    const tetikus = ev.pointerType === 'mouse';
    if (tetikus) wadah.current!.focus({ preventScroll: true });
    if (sasaran.closest('.st-pegang')) return seret(ev, aktif, terpilih, ketuk);
    if (!tetikus) return mulai(ev, 'lain', () => {}, { ketuk });
    const tambahan = ev.shiftKey || ev.ctrlKey || ev.metaKey || ev.altKey || banyak;
    const kena = !tambahan && diTitik(ev.clientX, ev.clientY, false);
    if (kena && !kena.e.kunci && !kena.b.kunci) {
      setDiketuk(undefined);
      const id = denganGrup(kena.b.elemen, [kena.e.id]);
      pilih(id, kena.b.id);
      return seret(ev, kena.b, kena.b.elemen.filter((e) => id.includes(e.id)), ketuk);
    }
    if (!kertas.current.contains(sasaran)) return mulai(ev, 'lain', () => {}, { ketuk: () => { pilih([]); setDiketuk(undefined); } });
    // Dari tempat kosong: menarik kotak untuk memilih beberapa sekaligus
    const a = titikDi(ev.clientX, ev.clientY);
    const b = kini.current.dok.bagian.find((i) => i.id === a.bagian)!;
    let area: Kotak | undefined;
    if (aktif.id !== b.id) onTekanBagian(b.id);
    mulai(ev, 'lain', (dx, dy) => {
      area = { x: Math.min(a.x, a.x + dx), y: Math.min(a.y, a.y + dy), l: Math.abs(dx), t: Math.abs(dy) };
      setMarka(area);
    }, {
      ketuk,
      lepas: (e) => {
        setMarka(undefined);
        if (!area) return;
        const m = area;
        const id = b.elemen.filter((i) => { const k = batas(kotak(b, i)); return !i.kunci && !i.sembunyi && k.x < m.x + m.l && k.x + k.l > m.x && k.y < m.y + m.t && k.y + k.t > m.y; }).map((i) => i.id);
        pilih([...(e.shiftKey ? kini.current.terpilih.map((t) => t.id) : []), ...denganGrup(b.elemen, id)], b.id);
      },
    });
  };

  // Cubit untuk memperbesar; roda tetikus dengan Ctrl melakukan hal yang sama
  useEffect(() => {
    const w = wadah.current!;
    let awal: { jarak: number; zoom: number } | undefined;
    const jarak = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const ke = (baru: number, x: number, y: number) => {
      const r = w.getBoundingClientRect();
      const [px, py] = [x - r.left, y - r.top];
      setZoom((lama) => {
        const z = Math.min(4, Math.max(0.3, baru));
        const k = z / lama;
        requestAnimationFrame(() => w.scrollTo({ left: (w.scrollLeft + px) * k - px, top: (w.scrollTop + py) * k - py }));
        return z;
      });
    };
    const zoomKini = () => zoomRef.current;
    const mulaiCubit = (e: TouchEvent) => {
      if (e.touches.length !== 2) return;
      e.preventDefault();
      awal = { jarak: jarak(e.touches), zoom: zoomKini() };
    };
    const cubit = (e: TouchEvent) => {
      if (!awal || e.touches.length !== 2) return;
      e.preventDefault();
      ke((awal.zoom * jarak(e.touches)) / awal.jarak, (e.touches[0].clientX + e.touches[1].clientX) / 2, (e.touches[0].clientY + e.touches[1].clientY) / 2);
    };
    const selesai = (e: TouchEvent) => { if (e.touches.length < 2) awal = undefined; };
    const roda = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      ke(zoomKini() * Math.exp(-e.deltaY / 300), e.clientX, e.clientY);
    };
    w.addEventListener('touchstart', mulaiCubit, { passive: false });
    w.addEventListener('touchmove', cubit, { passive: false });
    w.addEventListener('touchend', selesai);
    w.addEventListener('wheel', roda, { passive: false });
    return () => {
      w.removeEventListener('touchstart', mulaiCubit);
      w.removeEventListener('touchmove', cubit);
      w.removeEventListener('touchend', selesai);
      w.removeEventListener('wheel', roda);
    };
  }, []);
  const zoomRef = useRef(zoom);
  zoomRef.current = zoom;

  const bingkaiDi = (x: number, y: number) => {
    const kena = diTitik(x, y, false);
    return kena?.e.jenis === 'bingkai' || kena?.e.jenis === 'gambar' ? kena.e.id : undefined;
  };
  const jatuh = (ev: React.DragEvent) => {
    setTuju(undefined);
    const titik = titikDi(ev.clientX, ev.clientY);
    const bingkai = bingkaiDi(ev.clientX, ev.clientY);
    const [foto, elemen, berkas] = [ev.dataTransfer.getData(SERET_FOTO), ev.dataTransfer.getData(SERET_ELEMEN), ev.dataTransfer.files[0]];
    if (!foto && !elemen && !berkas?.type.startsWith('image/')) return;
    ev.preventDefault();
    if (foto) s.pakaiFoto(JSON.parse(foto) as FotoDipilih, titik, bingkai);
    else if (elemen) s.tambah(JSON.parse(elemen) as ElemenBaru, titik);
    else onBerkas(berkas, titik, bingkai);
  };

  const pilihan = (b: BagianKanvas) => {
    if (b.id !== (hidup ? kini.current.aktif.id : aktif.id)) return null;
    const el = b.elemen.filter((e) => terpilih.some((t) => t.id === e.id));
    const kotakEl = el.map((e) => ({ e, k: kotak(b, e) }));
    const bisa = el.filter((e) => !e.kunci);
    const satu = el.length === 1 ? el[0] : undefined;
    const utama = satu ? kotakEl[0].k : el.length ? gabung(kotakEl.map(({ k }) => batas(k))) : undefined;
    const sedangPotong = satu && potong === satu.id;
    const gaya = (k: Kotak & { putar?: number }): CSSProperties => ({ left: lb(k.x), top: lb(k.y), width: lb(k.l), height: lb(k.t), rotate: k.putar ? `${k.putar}deg` : undefined });
    const garisTipis = satu?.jenis === 'bentuk' && satu.bentuk === 'garis';
    const sisiX = !satu || !garisTipis;
    return (
      <div className='st-lapis'>
        {kotakEl.length > 1 && kotakEl.map(({ e, k }) => <div key={e.id} className='st-kotak' data-kunci={e.kunci || undefined} style={gaya(k)} />)}
        {utama && ketikId !== satu?.id && (
          <div className='st-kotak' data-kunci={!bisa.length || undefined} style={gaya(utama)}>
            {sedangPotong ? <div className='st-pegang st-potong' onPointerDown={(ev) => geserPotong(ev, satu)} /> : (
              <>
                <div className='st-pegang' />
                {bisa.length > 0 && gerak !== 'geser' && (
                  <>
                    {sisiX && ([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const).map(([x, y]) => (
                      <div key={`${x}${y}`} className='st-gagang' data-gagang={`${x},${y}`} onPointerDown={(ev) => ukurUlang(ev, x, y)} style={{ left: `${(x + 1) * 50}%`, top: `${(y + 1) * 50}%`, cursor: x === y ? 'nwse-resize' : 'nesw-resize' }} />
                    ))}
                    {satu && satu.jenis !== 'aset' && [-1, 1].map((x) => (
                      <div key={`x${x}`} className='st-gagang' data-sisi='x' data-gagang={`${x},0`} onPointerDown={(ev) => ukurUlang(ev, x, 0)} style={{ left: `${(x + 1) * 50}%`, top: '50%', cursor: 'ew-resize' }} />
                    ))}
                    {satu && !garisTipis && ['bingkai', 'gambar', 'bentuk'].includes(satu.jenis) && [-1, 1].map((y) => (
                      <div key={`y${y}`} className='st-gagang' data-sisi='y' data-gagang={`0,${y}`} onPointerDown={(ev) => ukurUlang(ev, 0, y)} style={{ left: '50%', top: `${(y + 1) * 50}%`, cursor: 'ns-resize' }} />
                    ))}
                    <div className='st-gagang st-putar' data-gagang='putar' onPointerDown={putar} style={{ left: '50%', top: 'calc(100% + 30px * var(--s))' }} />
                  </>
                )}
              </>
            )}
          </div>
        )}
        {garis.x !== undefined && <div className='st-garis' style={{ left: lb(garis.x), top: 0, bottom: 0, width: 'calc(1.5px * var(--s))', translate: '-50% 0' }} />}
        {garis.y !== undefined && <div className='st-garis' style={{ top: lb(garis.y), left: 0, right: 0, height: 'calc(1.5px * var(--s))', translate: '0 -50%' }} />}
        {marka && <div className='st-marka' style={gaya(marka)} />}
        {info && utama && <div className='st-angka' style={{ left: lb(utama.x + utama.l / 2), top: `calc(${lb(batas(utama).y)} - 30px * var(--s))` }}>{info}</div>}
        {info && !utama && <div className='st-angka' style={{ left: '50%', bottom: 'calc(22px * var(--s))' }}>{info}</div>}
        {!el.length && !b.kunci && <div className='st-tinggi' data-gagang='tinggi' title='Tarik untuk mengubah tinggi bagian' onPointerDown={ubahTinggi} />}
      </div>
    );
  };

  const selesaiKetik = () => {
    const id = ketikId;
    setKetikId(undefined);
    const e = kini.current.aktif.elemen.find((i) => i.id === id);
    // Tulisan yang dikosongkan tidak meninggalkan elemen tak terlihat
    if (e?.jenis === 'teks' && !e.isi.trim()) ubah((d) => ubahBagian(d, kini.current.aktif.id, (b) => ({ ...b, elemen: b.elemen.filter((i) => i.id !== id) })), `ketik-${id}`);
  };
  const diketik = ketikId ? aktif.elemen.find((e) => e.id === ketikId) : undefined;
  const ketik = diketik?.jenis === 'teks' ? {
    id: diketik.id, isian: <Pengetik key={diketik.id} awal={diketik.isi} onSelesai={selesaiKetik} onUbah={(teks) => ubah((d) => ubahElemen(d, [diketik.id], () => ({ isi: teks })), `ketik-${diketik.id}`)} />,
  } : undefined;

  return (
    <div className='relative flex min-h-0 min-w-0 flex-1 flex-col'>
      <div
        ref={wadah} tabIndex={-1} className='st-panggung min-h-0 flex-1' data-gerak={gerak || undefined} onPointerDown={tekan}
        onDragOver={(e) => {
          if (![SERET_FOTO, SERET_ELEMEN, 'Files'].some((t) => e.dataTransfer.types.includes(t))) return;
          e.preventDefault();
          if (!e.dataTransfer.types.includes(SERET_ELEMEN)) setTuju(bingkaiDi(e.clientX, e.clientY));
        }}
        onDragLeave={() => setTuju(undefined)} onDrop={jatuh}
      >
        {tuju && <style>{`[data-el="${tuju}"] { outline: calc(3px * var(--s)) solid var(--pilih) }`}</style>}
        <div className='mx-auto' style={{ width: LEBAR * skala, height: tinggiIsi * skala, margin: isDesktop ? '24px auto 0' : '10px auto 0', visibility: pas ? undefined : 'hidden' }}>
          <div ref={kertas} data-frame className='kv' style={{ width: LEBAR, transform: `scale(${skala})`, transformOrigin: '0 0', '--s': 1 / skala } as CSSProperties}>
            <div>
              {tampil.bagian.map((b) => (
                <Seksi key={b.id} bagian={b} isi={isi} onUkur={catat} aktif={b.id === aktif.id} seret={gerak === 'geser' && b.id === aktif.id} ketik={b.id === aktif.id ? ketik : undefined}>{pilihan(b)}</Seksi>
              ))}
            </div>
          </div>
        </div>
        <div className='flex justify-center px-4 pb-24 pt-8'>{kaki}</div>
      </div>
      {!gerak && !potong && !(ketikId && !isDesktop) && (terpilih.length > 0 || diketuk === aktif.id) && (
        <BilahCepat wadah={wadah} sasaran={`[data-seksi="${aktif.id}"]${terpilih.length && !ketikId ? ' .st-lapis > .st-kotak' : ketikId ? ` [data-el="${ketikId}"]` : ''}`} />
      )}
      <div className='pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-2 px-3'>
        <div className='pointer-events-auto flex items-center rounded-xl bg-gray-900 shadow-md'>
          {!isDesktop && <button type='button' aria-pressed={banyak} onClick={() => setBanyak(!banyak)} className={`flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold ${banyak ? 'bg-pink-500/15 text-pink-400' : ''}`}><MousePointerSquareDashed size={18} aria-hidden='true' /> Pilih beberapa</button>}
          <button type='button' aria-label='Perkecil' onClick={() => setZoom(Math.max(0.3, zoom / 1.25))} className='flex h-11 w-10 items-center justify-center'><Minus size={17} /></button>
          <button type='button' aria-label='Kembalikan ukuran layar' onClick={() => setZoom(1)} className='min-h-11 w-12 text-sm tabular-nums'>{Math.round(skala * 100)}%</button>
          <button type='button' aria-label='Perbesar' onClick={() => setZoom(Math.min(4, zoom * 1.25))} className='flex h-11 w-10 items-center justify-center'><Plus size={17} /></button>
        </div>
      </div>
    </div>
  );
}
