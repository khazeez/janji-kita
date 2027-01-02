'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { ArrowLeft, Blocks, CalendarHeart, Frame, Images, Layers, LayoutList, PaintBucket, Play, Plus, Redo2, Share2, Shapes, Type, Undo2, X } from 'lucide-react';
import { toast } from 'sonner';
import { appFont } from '@/lib/appFont';
import { buangCadangan, dariCadangan, useAutosave } from '@/hooks/useAutosave';
import { ubahPustaka } from '@/hooks/useData';
import { useHistory } from '@/hooks/useHistory';
import { useVisibleHeight } from '@/hooks/useVisibleHeight';
import { asetDokumen, bacaDokumen, idBaru, MAKS_ELEMEN, salin, type Dokumen, type Elemen } from '@/lib/dokumen';
import { lepasAnimasi } from '@/lib/animasi';
import { namaAset, tingkatAset } from '@/lib/asetHiasan';
import { toCategory } from '@/lib/eventCategory';
import { getInvitationView, invitationTitle } from '@/lib/invitation';
import { invitationState } from '@/lib/invitationState';
import BingkaiHuruf from '@/theme/huruf';
import { periksaDesain, tempatFungsi, tempatIsian } from '@/lib/periksaDesain';
import { showError } from '@/lib/requestJson';
import { batas, bulat, denganGrup, ubahBagian, ubahElemen } from '@/lib/studio';
import { terbuka, type Tingkat } from '@/lib/tingkat';
import { unggahPustaka } from '@/lib/unggahPustaka';
import type { AllInvitationData, InvitationDataUser } from '@/types/interface';
import Coba from '../invitation/Coba';
import EditorBasic from '../layout/editor-ui/EditorBasic';
import EditorEvent from '../layout/editor-ui/EditorEvent';
import EditorGallery from '../layout/editor-ui/EditorGallery';
import EditorGift from '../layout/editor-ui/EditorGift';
import EditorLoveStory from '../layout/editor-ui/EditorLoveStory';
import EditorShare from '../layout/editor-ui/EditorShare';
import { deleteDiscardedPhotos } from '../layout/editor-ui/ImageUploadField';
import { MasalahSimpan, StatusSimpan } from '../layout/editor-ui/StatusSimpan';
import '../layout/editor-ui/editor.css';
import { StudioContext, type ElemenBaru, type FotoDipilih, type Panel, type PanelData, type Studio as Konteks, type Titik } from './konteks';
import PanelAtur from './PanelAtur';
import PanelBagian, { BagianTerkunci } from './PanelBagian';
import { PanelBingkai, PanelBlok, PanelFoto, PanelHiasan, PanelLapisan, PanelLatar, PanelTeks } from './PanelIsi';
import Panggung, { type PegangPanggung } from './Panggung';
import Terbit from './Terbit';
import { beriTahuTerkunci } from './terkunci';
import TombolTerbit, { type KeadaanTerbit } from './TombolTerbit';

const PANEL: { id: Panel; label: string; ikon: typeof Type; pemilik?: boolean }[] = [
  { id: 'bagian', label: 'Bagian', ikon: LayoutList }, { id: 'teks', label: 'Teks', ikon: Type }, { id: 'bingkai', label: 'Bingkai', ikon: Frame }, { id: 'foto', label: 'Foto', ikon: Images }, { id: 'hiasan', label: 'Hiasan', ikon: Shapes },
  { id: 'blok', label: 'Blok', ikon: Blocks }, { id: 'latar', label: 'Latar', ikon: PaintBucket }, { id: 'lapisan', label: 'Lapisan', ikon: Layers }, { id: 'data', label: 'Data acara', ikon: CalendarHeart }, { id: 'bagikan', label: 'Bagikan', ikon: Share2, pemilik: true },
];
const DATA: [PanelData, string][] = [['nama', 'Nama'], ['acara', 'Waktu'], ['galeri', 'Galeri'], ['cerita', 'Cerita'], ['hadiah', 'Hadiah']];
const ikonTombol = 'flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent';
const SALINAN = 'janjikita-salinan';

export default function Studio({ data: awal, isOwner, tingkat, terbit, belumAda }: { data: AllInvitationData; isOwner: boolean; tingkat: Tingkat; terbit: KeadaanTerbit; /** Desainnya baru diambil dari template */ belumAda?: boolean }) {
  const { data: isiData, update, undo, redo, canUndo, canRedo, version } = useHistory<AllInvitationData>(useMemo(() => ({
    ...awal,
    invitationDocument: { ...awal.invitationDocument, draft: bacaDokumen(awal.invitationDocument?.draft) },
    invitationGift: awal.invitationGift ?? { giftId: '', invitationId: awal.invitationId, address: '', invitationGiftBank: [], invitationGiftWallet: [], createdAt: '', updatedAt: '' },
  }), [awal]));
  const [url, setUrl] = useState(awal.invitationUrl);
  const [baruTerbit, setBaruTerbit] = useState(false);
  const data = useMemo(() => ({ ...isiData, invitationUrl: url, ...(baruTerbit && { invitationStatus: 'published' as const, packageTier: 'silver' as const, expiredAt: undefined }) }), [isiData, url, baruTerbit]);
  const dok = isiData.invitationDocument!.draft!;
  const simpan = useAutosave(data, belumAda);

  const pindahan = !!belumAda && invitationState(awal) !== 'draft';
  useEffect(() => {
    if (pindahan) toast.info('Undangan ini sudah aktif. Tamu tetap melihat tampilan sekarang sampai kamu menekan Perbarui.', { id: 'pindahan', duration: 9000 });
  }, [pindahan]);

  const [idAktif, setIdAktif] = useState((dok.bagian.find((b) => !b.sembunyi) || dok.bagian[0]).id);
  const [idPilih, setIdPilih] = useState<string[]>([]);
  const aktif = dok.bagian.find((b) => b.id === idAktif) || dok.bagian[0];
  const terpilih = useMemo(() => (aktif.kunci ? [] : aktif.elemen.filter((e) => idPilih.includes(e.id))), [aktif, idPilih]);
  const [potong, setPotong] = useState<string>();
  const [panel, setPanel] = useState<Panel | undefined>(dok.bagian.some((b) => b.elemen.length) ? 'bagian' : 'teks');
  const [panelData, setPanelData] = useState<PanelData>('nama');
  const [mencoba, setMencoba] = useState(false);
  const [menerbitkan, setMenerbitkan] = useState(false);
  const [cadangan, setCadangan] = useState<AllInvitationData | null>(null);
  const panggung = useRef<PegangPanggung>(null);
  const badan = useRef<HTMLDivElement>(null);
  const mengetik = useVisibleHeight();

  const [isDesktop, setIsDesktop] = useState<boolean>();
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const ubahLayar = () => setIsDesktop(mq.matches);
    ubahLayar();
    if (!mq.matches) setPanel(undefined);
    mq.addEventListener('change', ubahLayar);
    return () => mq.removeEventListener('change', ubahLayar);
  }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- sekali saat dibuka
  useEffect(() => setCadangan(dariCadangan(isiData)), []);

  const kini = useRef({ aktif, terpilih, dok, simpan, data, isDesktop });
  kini.current = { aktif, terpilih, dok, simpan, data, isDesktop };
  useEffect(() => () => {
    const { data: akhir, simpan: s } = kini.current;
    const u = akhir.invitationDataUser;
    if (s.status === 'saved') deleteDiscardedPhotos([u.groomPhotoUrl, u.bridePhotoUrl, ...(u.galleryPhotos || [])]);
  }, []);

  const ubah = useCallback((f: (d: Dokumen) => Dokumen, kunci = '') => update((lama) => {
    const draft = f(lama.invitationDocument!.draft!);
    return draft === lama.invitationDocument!.draft ? lama : { ...lama, invitationDocument: { ...lama.invitationDocument, draft } };
  }, kunci), [update]);
  const pilih = useCallback((id: string[], bagian?: string) => {
    if (bagian) setIdAktif(bagian);
    setIdPilih(id);
    setPotong(undefined);
    // Di HP pengaturan dan panel bergantian; kanvasnya harus tetap terlihat
    if (!kini.current.isDesktop && id.length) setPanel(undefined);
  }, []);

  const atur = useCallback<Konteks['atur']>((f, kunci = '') => {
    const id = kini.current.terpilih.map((e) => e.id);
    ubah((d) => ubahElemen(d, id, typeof f === 'function' ? f : () => f), kunci && `${kunci}-${id.join()}`);
  }, [ubah]);

  const muat = (jumlah: number, bagian = kini.current.aktif) => {
    if (bagian.kunci) { toast.info(`${bagian.nama} dikunci. Buka kuncinya dulu.`); return false; }
    if (bagian.elemen.length + jumlah <= MAKS_ELEMEN) return true;
    toast.info(`Satu bagian paling banyak ${MAKS_ELEMEN} elemen.`);
    return false;
  };
  const tambah = useCallback<Konteks['tambah']>((e, titik) => {
    const t = titik || panggung.current!.tengah();
    const b = kini.current.dok.bagian.find((x) => x.id === t.bagian)!;
    if (!muat(1, b)) return;
    let [x, y] = [t.x - e.l / 2, t.y - e.t / 2];
    // Yang ditambahkan beruntun tidak bertumpuk persis
    while (!titik && b.elemen.some((o) => Math.abs(o.x - x) < 1 && Math.abs(o.y - y) < 1)) { x += 3; y += 3; }
    const id = idBaru();
    ubah((d) => ubahBagian(d, b.id, (s) => ({ ...s, elemen: [...s.elemen, { ...e, id, x: bulat(x), y: bulat(y) } as Elemen] })));
    pilih([id], b.id);
  }, [ubah, pilih]);

  const pakaiFoto = useCallback<Konteks['pakaiFoto']>((f, titik, bingkai) => {
    const foto = { src: f.src, x: 50, y: 50, zoom: 1 };
    const satu = kini.current.terpilih.length === 1 ? kini.current.terpilih[0] : undefined;
    const tujuan = bingkai || (!titik && satu && (satu.jenis === 'bingkai' || satu.jenis === 'gambar') ? satu.id : undefined);
    if (tujuan) {
      const b = kini.current.dok.bagian.find((x) => x.elemen.some((e) => e.id === tujuan))!;
      if (!muat(0, b)) return;
      ubah((d) => ubahElemen(d, [tujuan], () => ({ foto }) as Partial<Elemen>));
      return pilih([tujuan], b.id);
    }
    const r = f.tinggi / f.lebar || 1;
    const l = Math.min(70, 90 / r);
    tambah({ jenis: 'gambar', foto, l: bulat(l), t: bulat(l * r) } as ElemenBaru, titik);
  }, [ubah, pilih, tambah]);

  const hapus = useCallback(() => {
    const id = kini.current.terpilih.filter((e) => !e.kunci).map((e) => e.id);
    if (!id.length) { if (kini.current.terpilih.length) toast.info('Elemen ini dikunci. Buka kuncinya dulu.'); return; }
    ubah((d) => ubahBagian(d, kini.current.aktif.id, (b) => ({ ...b, elemen: b.elemen.filter((e) => !id.includes(e.id)) })));
    pilih([]);
  }, [ubah, pilih]);
  const tempelkan = useCallback((elemen: Elemen[]) => {
    if (!elemen.length || !muat(elemen.length)) return;
    const b = kini.current.aktif;
    ubah((d) => ubahBagian(d, b.id, (x) => ({ ...x, elemen: [...x.elemen, ...elemen] })));
    pilih(elemen.map((e) => e.id), b.id);
  }, [ubah, pilih]);
  const gandakan = useCallback(() => tempelkan(salin(kini.current.terpilih, 4).map((e) => ({ ...e, kunci: undefined }))), [tempelkan]);

  const lihatBagian = useCallback((id: string) => setTimeout(() => panggung.current?.gulirKe(id), 60), []);
  const bukaPanel = useCallback<Konteks['bukaPanel']>((p, d) => {
    flushSync(() => { setPanel(p); if (d) setPanelData(d); });
    badan.current?.scrollTo({ top: 0 });
  }, []);

  const salinKeTempat = () => {
    if (!kini.current.terpilih.length) return;
    try { localStorage.setItem(SALINAN, JSON.stringify(kini.current.terpilih)); } catch {}
  };
  const tempelDariTempat = () => {
    try {
      const mentah = JSON.parse(localStorage.getItem(SALINAN) || 'null');
      if (!mentah) return;
      // Salinan bisa berasal dari desain lain, jadi dibaca seperti data dari luar
      const isi = bacaDokumen({ bagian: [{ id: 'salinan', elemen: mentah }] });
      const kunci = [...asetDokumen(isi)].find((a) => !terbuka(tingkatAset(a), tingkat));
      if (kunci) beriTahuTerkunci(namaAset(kunci), tingkatAset(kunci));
      tempelkan(salin(isi.bagian[0].elemen.filter((e) => e.jenis !== 'aset' || terbuka(tingkatAset(e.aset), tingkat)).map((e) => ({ ...e, ...lepasAnimasi(e, (t) => terbuka(t, tingkat)) })), 4));
    } catch {}
  };

  const keluar = mencoba || menerbitkan;
  useEffect(() => {
    const tekan = (e: KeyboardEvent) => {
      if (keluar) { if (e.key === 'Escape') setMencoba(false); return; }
      const el = document.activeElement as HTMLElement | null;
      if (el?.isContentEditable) return;
      const ctrl = e.ctrlKey || e.metaKey;
      const huruf = e.key.toLowerCase();
      if (ctrl && !e.altKey && (huruf === 'z' || huruf === 'y')) {
        // Link dan email punya isian sendiri yang tidak ikut riwayat ini
        if (el instanceof HTMLInputElement && el.id && !/^(isi|atur)-/.test(el.id)) return;
        e.preventDefault();
        return huruf === 'y' || e.shiftKey ? redo() : undo();
      }
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && (el as HTMLInputElement).type !== 'range' && (el as HTMLInputElement).type !== 'checkbox') return;
      const ada = kini.current.terpilih.length > 0;
      if (ctrl && !e.altKey) {
        if (huruf === 'c' && ada && !getSelection()?.toString()) salinKeTempat();
        else if (huruf === 'x' && ada) { salinKeTempat(); hapus(); }
        else if (huruf === 'v') tempelDariTempat();
        else if (huruf === 'd' && ada) gandakan();
        else if (huruf === 'a') pilih(kini.current.aktif.elemen.filter((x) => !x.kunci && !x.sembunyi).map((x) => x.id));
        else if (huruf === 'g' && ada) atur({ grup: e.shiftKey || kini.current.terpilih.length < 2 ? undefined : idBaru() });
        else return;
        e.preventDefault();
        return;
      }
      if (e.key === 'Escape') {
        setPotong(undefined);
        if (!potong) pilih([]);
      } else if (ada && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); hapus(); }
      else if (ada && e.key.startsWith('Arrow') && el?.tagName !== 'INPUT') {
        e.preventDefault();
        const n = e.shiftKey ? 5 : 0.5;
        const [dx, dy] = ({ ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] } as Record<string, number[]>)[e.key];
        atur((x) => (x.kunci ? {} : { x: bulat(x.x + dx), y: bulat(x.y + dy) }), 'panah');
      }
    };
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  });

  const view = useMemo(() => getInvitationView(data), [data]);
  const isi = useMemo(() => ({ data, view, guestName: '', editor: true }), [data, view]);
  const temuan = useMemo(() => (menerbitkan ? periksaDesain(data, dok) : []), [menerbitkan, data, dok]);
  const konteks = useMemo<Konteks>(() => ({
    data, dok, isi, aktif, terpilih, tingkat, isDesktop: !!isDesktop, ubah, atur, pilih, tambah, pakaiFoto, potong, setPotong, hapus, gandakan, bukaPanel, lihatBagian,
  }), [data, dok, isi, aktif, terpilih, tingkat, isDesktop, ubah, atur, pilih, tambah, pakaiFoto, potong, hapus, gandakan, bukaPanel, lihatBagian]);

  const patchUser = (patch: Partial<InvitationDataUser>) => update((l) => ({ ...l, invitationDataUser: { ...l.invitationDataUser, ...patch } }), patch.galleryPhotos ? '' : Object.keys(patch).join());
  const isiPanel = () => {
    switch (panel) {
      case 'bagian': return <PanelBagian />;
      case 'teks': return <PanelTeks />;
      case 'bingkai': return <PanelBingkai />;
      case 'foto': return <PanelFoto />;
      case 'hiasan': return <PanelHiasan />;
      case 'blok': return <PanelBlok />;
      case 'latar': return aktif.kunci ? <BagianTerkunci /> : <PanelLatar />;
      case 'lapisan': return aktif.kunci ? <BagianTerkunci /> : <PanelLapisan />;
      case 'bagikan': return isOwner && <EditorShare data={data} onSlugSaved={setUrl} onTerbit={() => setMenerbitkan(true)} />;
      case 'data': return (
        <>
          <div role='group' aria-label='Data acara' className='scrollbar-hide -mx-4 mb-5 flex gap-x-5 overflow-x-auto px-4 lg:-mx-5 lg:px-5'>
            {DATA.map(([id, nama]) => <button key={id} onClick={() => setPanelData(id)} aria-pressed={panelData === id} className={`min-h-11 flex-shrink-0 border-b-2 text-sm font-semibold ${panelData === id ? 'border-pink-500' : 'border-transparent text-gray-400 hover:text-white'}`}>{nama}</button>)}
          </div>
          {panelData === 'nama' && <EditorBasic data={data} onTitleChange={(eventTitle) => update((l) => ({ ...l, eventTitle }), 'eventTitle')} onChange={patchUser} />}
          {panelData === 'acara' && <EditorEvent key={version} events={data.invitationEvent} onChange={(invitationEvent) => update((l) => ({ ...l, invitationEvent }), `event-${invitationEvent.length}`)} />}
          {panelData === 'galeri' && <EditorGallery photos={data.invitationDataUser.galleryPhotos || []} folder={`invitations/${data.invitationId}/gallery`} onChange={(galleryPhotos) => patchUser({ galleryPhotos })} />}
          {panelData === 'cerita' && <EditorLoveStory moments={data.invitationDataUser.loveStory || []} onChange={(loveStory) => patchUser({ loveStory })} />}
          {panelData === 'hadiah' && <EditorGift data={data.invitationGift} hasTwoOwners={toCategory(data.eventCategory) === 'wedding'} onChange={(invitationGift) => update((l) => ({ ...l, invitationGift }), 'gift')} />}
        </>
      );
    }
  };

  const judul = PANEL.find((p) => p.id === panel)?.label;
  const wadahPanel = panel && (
    <section aria-label={judul} className={isDesktop ? 'flex w-80 flex-shrink-0 flex-col border-r border-white/10 bg-gray-900' : 'editor-naik z-20 flex h-[56%] flex-shrink-0 flex-col rounded-t-2xl border-t border-white/15 bg-gray-900'}>
      <div className='flex flex-shrink-0 items-center py-1 pl-4 pr-2 lg:pl-5'>
        <h2 className='judul flex-1 text-2xl'>{judul}</h2>
        <button onClick={() => setPanel(undefined)} aria-label='Tutup panel' className={ikonTombol}><X size={20} /></button>
      </div>
      <div ref={badan} key={panel} className='relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-10 pt-2 lg:px-5'>{isiPanel()}</div>
    </section>
  );
  const menu = (
    <nav aria-label='Alat' className={isDesktop ? 'flex w-20 flex-shrink-0 flex-col overflow-y-auto border-r border-white/10 bg-gray-900 p-1.5' : 'scrollbar-hide flex flex-shrink-0 overflow-x-auto border-t border-white/10 bg-gray-900 px-1 pb-[env(safe-area-inset-bottom)]'}>
      {PANEL.filter((p) => isOwner || !p.pemilik).map(({ id, label, ikon: Ikon }) => (
        <button key={id} onClick={() => setPanel(panel === id ? undefined : id)} aria-expanded={panel === id}
          className={`flex min-h-14 min-w-16 flex-shrink-0 flex-col items-center justify-center gap-1 rounded-xl text-xs font-medium ${panel === id ? 'bg-pink-500/15 text-pink-400' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}>
          <Ikon size={20} aria-hidden='true' />{label}
        </button>
      ))}
    </nav>
  );
  const kanvas = isDesktop !== undefined && (
    <Panggung
      ref={panggung}
      onTekanBagian={(id) => pilih([], id)}
      onDuaKali={(e) => {
        if (e.jenis === 'teks') { if (!e.isian) return 'ketik'; bukaPanel('data', tempatIsian(e.isian)); }
        else if (e.jenis === 'gambar' || (e.jenis === 'bingkai' && e.foto)) setPotong(e.id);
        else if (e.jenis === 'bingkai') bukaPanel('foto');
        else if (e.jenis === 'fungsi') bukaPanel('data', tempatFungsi[e.fungsi] || 'nama');
      }}
      onBerkas={async (file: File, titik: Titik, bingkai?: string) => {
        const id = toast.loading('Mengunggah foto…');
        try {
          const foto: FotoDipilih & Awaited<ReturnType<typeof unggahPustaka>> = await unggahPustaka(file);
          ubahPustaka((l) => [foto, ...l]);
          pakaiFoto(foto, titik, bingkai);
        } catch (e) { showError(e); } finally { toast.dismiss(id); }
      }}
      kaki={<button onClick={() => setPanel('bagian')} className='flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold text-gray-300 hover:text-white'><Plus size={18} aria-hidden='true' /> Tambah bagian</button>}
    />
  );
  const kotak = useCallback<PegangPanggung['kotak']>((b, e) => panggung.current?.kotak(b, e) ?? batas(e), []);

  return (
    <StudioContext value={konteks}>
      <BingkaiHuruf nama={data.product?.productName}>
      <div className={`${appFont} fixed inset-x-0 top-0 flex h-dvh flex-col overflow-hidden bg-gray-900 text-white`} style={mengetik && !isDesktop ? { height: mengetik.height, top: mengetik.top } : undefined}>
        <div inert={mencoba} className='flex min-h-0 flex-1 flex-col'>
          <header className='flex flex-shrink-0 items-center gap-1 border-b border-white/10 px-2 py-1.5 md:gap-2 md:px-3'>
            <Link href='/dashboard' aria-label='Kembali ke dashboard' className={ikonTombol}><ArrowLeft size={20} /></Link>
            <div className='min-w-0 flex-1 md:flex md:items-center md:gap-3'>
              <input
                id='isi-projectName' aria-label='Nama desain' title='Nama desain, hanya kamu yang melihat' value={isiData.projectName ?? ''} placeholder={invitationTitle(data)} maxLength={80}
                onChange={(e) => update((l) => ({ ...l, projectName: e.target.value }), 'projectName')} onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                className='w-full truncate rounded-lg border border-transparent bg-transparent px-2 py-0.5 text-base font-semibold placeholder:text-white/80 hover:border-white/20 focus:border-pink-500 focus:outline-none md:w-64 md:py-2'
              />
              <div className='px-2 md:px-0'><StatusSimpan simpan={simpan} /></div>
            </div>
            <button onClick={undo} disabled={!canUndo} aria-label='Urungkan' title='Urungkan (Ctrl+Z)' className={ikonTombol}><Undo2 size={20} /></button>
            <button onClick={redo} disabled={!canRedo} aria-label='Ulangi' title='Ulangi (Ctrl+Y)' className={`${ikonTombol} max-sm:w-9 ${canRedo ? '' : 'max-sm:hidden'}`}><Redo2 size={20} /></button>
            <button onClick={() => { pilih([]); setMencoba(true); }} aria-label='Coba undangan' className='flex min-h-11 min-w-10 flex-shrink-0 items-center justify-center gap-2 rounded-xl text-sm font-semibold hover:bg-white/10 md:px-4'><Play size={18} aria-hidden='true' /><span className='hidden md:inline'>Coba</span></button>
            {isOwner && <TombolTerbit data={data} awal={baruTerbit ? { punyaSalinan: true, berubah: false } : terbit} key={String(baruTerbit)} simpan={simpan} onTerbitkan={() => setMenerbitkan(true)} />}
          </header>
          <MasalahSimpan
            simpan={simpan} onBuang={() => { buangCadangan(data.invitationId); setCadangan(null); }}
            onPulihkan={cadangan ? () => {
              update(() => ({ ...cadangan, invitationDocument: { ...cadangan.invitationDocument, draft: bacaDokumen(cadangan.invitationDocument?.draft) } }));
              setCadangan(null);
            } : undefined}
          />
          {isDesktop === undefined ? <div className='flex-1' /> : isDesktop ? (
            <div className='flex min-h-0 flex-1'>
              {menu}{wadahPanel}{kanvas}
              <aside aria-label='Pengaturan' className='flex w-72 flex-shrink-0 flex-col border-l border-white/10 bg-gray-900'><PanelAtur kotak={kotak} /></aside>
            </div>
          ) : (
            <>
              {kanvas}
              {terpilih.length > 0 && !panel && <div className='editor-naik z-20 flex-shrink-0 border-t border-white/15 bg-gray-900 pb-[env(safe-area-inset-bottom)]'><PanelAtur kotak={kotak} onSelesai={() => pilih([])} /></div>}
              {wadahPanel}
              {!(terpilih.length > 0 && !panel) && !mengetik && menu}
            </>
          )}
        </div>
        {mencoba && isDesktop !== undefined && <Coba data={data} isDesktop={isDesktop} onClose={() => setMencoba(false)} />}
        {menerbitkan && (
          <Terbit
            data={data} tersimpan={simpan.status === 'saved'} peringatan={temuan.map((t) => t.pesan)} onTerbit={() => setBaruTerbit(true)} onClose={() => setMenerbitkan(false)}
            onPeriksa={(i) => {
              const t = temuan[i];
              const b = dok.bagian.find((x) => x.id === t.bagian)!;
              pilih(t.elemen ? denganGrup(b.elemen, [t.elemen]) : [], t.bagian);
              if (t.data) bukaPanel('data', t.data);
              setTimeout(() => panggung.current?.gulirKe(t.bagian, t.elemen), 80);
            }}
          />
        )}
      </div>
      </BingkaiHuruf>
    </StudioContext>
  );
}
