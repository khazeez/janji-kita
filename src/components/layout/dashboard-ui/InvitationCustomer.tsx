'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Link from 'next/link';
import { mutate } from 'swr';
import { toast } from 'sonner';
import {
  ArrowLeft, Check, LayoutList, Loader2, Palette, PencilLine, Play, Redo2, Share2, Sticker, TriangleAlert, Undo2, X,
} from 'lucide-react';
import { appFont } from '@/lib/siteFont';
import ThemePreview, { type PreviewPart } from '@/components/invitation/ThemePreview';
import { useAutosave } from '@/hooks/useAutosave';
import { useHistory } from '@/hooks/useHistory';
import { useVisibleHeight } from '@/hooks/useVisibleHeight';
import { getMissing, type Missing } from '@/lib/completeness';
import { getEditorFields, type EditorField } from '@/lib/editorFields';
import { toCategory } from '@/lib/eventCategory';
import { invitationTitle } from '@/lib/invitation';
import { cariEl, latarDi, layarKanvas, letakDi, pilihanDi, samaPilihan, ubahGeseran, ubahLatar, type Pilihan } from '@/lib/kanvasSusun';
import { bacaSusunan, BAGIAN_TEMA, fotoSusunan, MAKS_TEMPELAN, urutkan, type Part, type Susunan, type Tempelan } from '@/lib/susunan';
import { hitTest, scrollToTarget } from '@/lib/canvasHit';
import { SusunContext } from '@/theme/kit/susun';
import EditorBagian, { bagianBaru, type AturBagian } from '../editor-ui/EditorBagian';
import PanelPilihan from '../editor-ui/PanelPilihan';
import { useAturLatar } from '../editor-ui/AturLatar';
import { KelompokAtur } from '../editor-ui/kontrol';
import EditorHiasan, { type TempelanBaru } from '../editor-ui/EditorHiasan';
import type { AllInvitationData, InvitationDataUser } from '@/types/interface';
import EditorBasic from '../editor-ui/EditorBasic';
import EditorCanvas from '../editor-ui/EditorCanvas';
import EditorEvent from '../editor-ui/EditorEvent';
import EditorGallery from '../editor-ui/EditorGallery';
import EditorGift from '../editor-ui/EditorGift';
import EditorLoveStory from '../editor-ui/EditorLoveStory';
import EditorOverview from '../editor-ui/EditorOverview';
import EditorShare from '../editor-ui/EditorShare';
import EditorThemes from '../editor-ui/EditorThemes';
import QuickEdit from '../editor-ui/QuickEdit';
import { deleteDiscardedPhotos, discardPhoto } from '../editor-ui/ImageUploadField';
import { fieldId } from '../editor-ui/fields';
import '../editor-ui/editor.css';

type EditorTab = 'overview' | 'theme' | 'bagian' | 'hiasan' | 'story' | 'share' | Missing['tab'];

// Musik belum ada di sini karena kolomnya belum ada di database
const TABS = [
  { id: 'overview', label: 'Isi', title: 'Isi undangan', icon: PencilLine },
  { id: 'theme', label: 'Tema', title: 'Tema', icon: Palette },
  { id: 'bagian', label: 'Bagian', title: 'Bagian', icon: LayoutList },
  { id: 'hiasan', label: 'Hiasan', title: 'Hiasan', icon: Sticker },
  { id: 'share', label: 'Bagikan', title: 'Bagikan', icon: Share2, ownerOnly: true },
] as const satisfies { id: EditorTab; label: string; title: string; icon: unknown; ownerOnly?: boolean }[];

/** Dibuka dari dalam tab Isi */
const ISIAN: Partial<Record<EditorTab, string>> = { basic: 'Nama dan foto', event: 'Waktu dan tempat', gallery: 'Galeri foto', story: 'Cerita kalian', gift: 'Hadiah' };

const PREVIEW_PART: Partial<Record<EditorTab, PreviewPart>> = { basic: 'top', event: 'event', gallery: 'gallery', story: 'story', gift: 'gift' };
const iconButton = 'flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl hover:bg-white/10 disabled:opacity-35 disabled:hover:bg-transparent';

/** Latar, warna, dan huruf untuk seluruh undangan */
function WarnaSemua(props: Omit<Parameters<typeof useAturLatar>[0], 'id'>) {
  const { susunan, tema, onUbah } = props;
  return (
    <>
      <KelompokAtur kelompok={useAturLatar({ id: 'semua', ...props })} aktif='' onAktif={() => {}} isDesktop />
      {latarDi(susunan, tema, 'semua') && (
        <button type='button' onClick={() => onUbah((s) => ubahLatar(s, tema, 'semua', null))} className='mt-6 min-h-11 text-sm font-semibold text-gray-300 hover:text-white'>Kembalikan semua bagian</button>
      )}
    </>
  );
}

/** Undangan yang bisa dipakai seperti oleh tamu */
function TryOut({ data, isDesktop, onClose }: { data: AllInvitationData; isDesktop: boolean; onClose: () => void }) {
  return (
    <div role='dialog' aria-modal='true' aria-label='Coba undangan' className='bg-gray-950 absolute inset-0 z-50 flex flex-col'>
      <div className='flex items-center gap-3 border-b border-white/10 bg-gray-900 px-3 py-2'>
        <p className='min-w-0 flex-1 pl-1 text-sm text-gray-300'>Begini tampilannya di HP tamu. Coba buka dan gulir.</p>
        <button onClick={onClose} autoFocus className='flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold hover:bg-white/20'>
          <X size={18} aria-hidden='true' /> Kembali edit
        </button>
      </div>
      <div className='min-h-0 flex-1'><ThemePreview data={data} startOpen={false} fill={!isDesktop} /></div>
    </div>
  );
}

export default function InvitationEditor({ data: initialData, isNew, isOwner }: {
  data: AllInvitationData;
  isNew: boolean;
  isOwner: boolean;
}) {
  const { data: content, update, undo, redo, canUndo, canRedo, version } = useHistory<AllInvitationData>({
    ...initialData,
    invitationGift: initialData.invitationGift ?? {
      giftId: '', invitationId: initialData.invitationId, address: '', invitationGiftBank: [], invitationGiftWallet: [], createdAt: '', updatedAt: '',
    },
  });
  // Link dan tema punya tombol simpan sendiri, jadi tidak ikut "urungkan"
  const [invitationUrl, setInvitationUrl] = useState(initialData.invitationUrl);
  const [product, setProduct] = useState(initialData.product);
  const [trying, setTrying] = useState<typeof product>();
  const [changingTheme, setChangingTheme] = useState(false);
  const data = useMemo(() => ({ ...content, invitationUrl, product }), [content, invitationUrl, product]);
  const shown = useMemo(() => (trying ? { ...data, product: trying } : data), [data, trying]);

  const save = useAutosave(data);
  const missing = useMemo(() => getMissing(data), [data]);
  const fields = useMemo(() => getEditorFields(data), [data]);

  const [tab, setTab] = useState<EditorTab>('overview');
  const [isPanelOpen, setIsPanelOpen] = useState(true); // desktop
  const [isSheetOpen, setIsSheetOpen] = useState(false); // HP
  const [part, setPart] = useState<PreviewPart>();
  const [showCover, setShowCover] = useState(isNew);
  const [isTrying, setIsTrying] = useState(false);
  const [pilihan, setPilihan] = useState<Pilihan>();
  const [tumpukan, setTumpukan] = useState<Pilihan[]>([]);
  const [kelompok, setKelompok] = useState('isi');
  const [menutupi, setMenutupi] = useState(false);
  const [urutanTema, setUrutanTema] = useState<Part[]>([...BAGIAN_TEMA]);
  const [selected, setSelected] = useState<{ name: string; from: 'canvas' | 'panel' }>();
  const field = fields.find((f) => f.name === selected?.name);
  const panel = useRef<HTMLDivElement>(null);

  // Tema berat, jadi hanya dipasang sekali: susunan HP dan desktop tidak dirender bersamaan
  const [isDesktop, setIsDesktop] = useState<boolean>();
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const change = () => setIsDesktop(mq.matches);
    change();
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, []);
  const typing = useVisibleHeight();

  const latest = useRef({ data, isSaved: true });
  latest.current = { data, isSaved: save.status === 'saved' };
  useEffect(() => () => {
    const { data: last, isSaved } = latest.current;
    const user = last.invitationDataUser;
    if (isSaved) deleteDiscardedPhotos([user.groomPhotoUrl, user.bridePhotoUrl, ...(user.galleryPhotos || []), ...fotoSusunan(bacaSusunan(user.layout))]);
  }, []);

  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isTrying) setIsTrying(false);
        else {
          setSelected(undefined);
          setPilihan(undefined);
        }
      }
      if (!(e.ctrlKey || e.metaKey) || e.altKey || isTrying) return;
      // Link dan email punya isian sendiri yang tidak ikut riwayat ini
      const active = document.activeElement;
      if (active instanceof HTMLInputElement && active.id && !/^(isi|cepat)-/.test(active.id)) return;
      const key = e.key.toLowerCase();
      if (key === 'z' || key === 'y') {
        e.preventDefault();
        if (key === 'y' || e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener('keydown', press);
    return () => window.removeEventListener('keydown', press);
  }, [undo, redo, isTrying]);

  /** Menggulir panel ke isian; `focus` untuk langsung mengetik */
  const reveal = (name: string, focus: boolean) => {
    const input = document.getElementById(fieldId(name));
    const box = panel.current;
    if (!input || !box) return;
    if (focus) input.focus({ preventScroll: true });
    const offset = input.getBoundingClientRect().top - box.getBoundingClientRect().top;
    box.scrollTo({ top: box.scrollTop + offset - Math.min(120, box.clientHeight / 3) });
  };

  const openTab = (next: EditorTab, name?: string) => {
    flushSync(() => {
      setTab(next);
      setIsPanelOpen(true);
      setIsSheetOpen(true);
      setSelected(name ? { name, from: 'panel' } : undefined);
      setPilihan(undefined);
      if (PREVIEW_PART[next]) {
        setPart(PREVIEW_PART[next]);
        setShowCover(false);
      }
    });
    if (name) reveal(name, true);
    else panel.current?.scrollTo({ top: 0 });
  };

  const clickTab = (next: EditorTab) => {
    const isOpen = isDesktop ? isPanelOpen : isSheetOpen;
    if (next !== tab || !isOpen || pilihan) return openTab(next);
    setIsPanelOpen(false);
    setIsSheetOpen(false);
  };

  const patchUser = useCallback(
    (patch: Partial<InvitationDataUser>) => update(
      (prev) => ({ ...prev, invitationDataUser: { ...prev.invitationDataUser, ...patch } }),
      patch.galleryPhotos ? '' : Object.keys(patch).join()
    ),
    [update]
  );

  const mentah = content.invitationDataUser.layout;
  const susunan = useMemo(() => bacaSusunan(mentah), [mentah]);
  const bagian = useMemo(() => urutkan(urutanTema, susunan.bagian), [urutanTema, susunan]);
  const namaTema = shown.product?.productName || '';

  const ubahSusunan = useCallback((ubah: (s: Susunan) => Susunan, kunci = '') => update((prev) => ({
    ...prev, invitationDataUser: { ...prev.invitationDataUser, layout: bacaSusunan(ubah(bacaSusunan(prev.invitationDataUser.layout))) },
  }), kunci), [update]);

  const isDesktopRef = useRef(isDesktop);
  isDesktopRef.current = isDesktop;
  const fieldsRef = useRef(fields);
  fieldsRef.current = fields;
  const pilih = useCallback((p?: Pilihan, titik?: { x: number; y: number }) => {
    setPilihan(p);
    setTumpukan((lama) => (titik && layarKanvas() ? pilihanDi(layarKanvas()!, titik.x, titik.y) : lama.some((t) => samaPilihan(t, p)) ? lama : []));
    if (!p) {
      setSelected(undefined);
      return;
    }
    setPart(undefined);
    setIsSheetOpen(false);
    setIsPanelOpen(true);
    // Nama, tanggal, dan foto yang diklik langsung bisa diisi
    const layar = layarKanvas();
    const el = layar && p.jenis === 'geser' ? cariEl(layar, p) : null;
    let isian: string | undefined;
    if (layar && el) {
      const r = el.getBoundingClientRect();
      const hit = hitTest(layar, fieldsRef.current, titik?.x ?? r.left + r.width / 2, titik?.y ?? r.top + r.height / 2);
      const node = hit?.target instanceof Range ? hit.target.startContainer : hit?.target;
      if (node && el.contains(node)) isian = hit!.field.name;
    }
    setSelected(isian ? { name: isian, from: 'canvas' } : undefined);
    // Di HP panelnya mengambil separuh layar, jadi yang dipilih digulir ke bagian yang terlihat
    if (!isDesktopRef.current) setTimeout(() => {
      const kini = layarKanvas();
      const kena = kini && p.jenis !== 'bagian' && cariEl(kini, p);
      if (!kini || !kena) return;
      const [r, lihat] = [kena.getBoundingClientRect(), kini.getBoundingClientRect()];
      if (r.bottom > lihat.bottom - 12 || r.top < lihat.top + 48) scrollToTarget(kini, kena);
    }, 260);
  }, []);

  /** Klik dua kali di kanvas: langsung mengetik */
  const ketik = () => {
    // flushSync: papan ketik di iPhone hanya terbuka kalau fokusnya terjadi di dalam ketukan ini
    flushSync(() => setKelompok('isi'));
    const isian = document.querySelector<HTMLInputElement | HTMLTextAreaElement>('[data-panel-pilihan] [data-kelompok=isi] :is(input, textarea)');
    isian?.focus();
    // Kursornya di ujung kalimat; isian tanggal dan jam tidak mengenal kursor
    if (isian instanceof HTMLTextAreaElement || isian?.type === 'text') isian.setSelectionRange(isian.value.length, isian.value.length);
  };

  const tambahTempelan = (item: TempelanBaru, x?: number, y?: number) => {
    const layar = layarKanvas();
    if (!layar) return;
    if (susunan.tempelan.length >= MAKS_TEMPELAN) {
      toast.info(`Hiasan paling banyak ${MAKS_TEMPELAN}.`);
      return;
    }
    // Di HP panelnya ditutup dulu, supaya hiasannya jatuh di tengah layar yang terlihat
    flushSync(() => setIsSheetOpen(false));
    const r = layar.getBoundingClientRect();
    const tinggi = Math.max(r.height, layar.closest('.kanvas')?.clientHeight || 0);
    // Tanpa titik: di tengah layar yang terlihat, sedikit bergeser supaya tidak bertumpuk persis
    const geserSedikit = (susunan.tempelan.length % 5) * 9;
    const letak = letakDi(layar, x ?? r.left + r.width / 2 + geserSedikit, y ?? r.top + tinggi * 0.4 + geserSedikit);
    if (!letak) return;
    const id = crypto.randomUUID();
    ubahSusunan((s) => ({ ...s, tempelan: [...s.tempelan, { ...item, id, ...letak } as Tempelan] }));
    pilih({ jenis: 'tempel', id });
  };

  const hapusPilihan = (p: Pilihan) => {
    if (p.jenis === 'tempel') {
      const t = susunan.tempelan.find((i) => i.id === p.id);
      if (t?.jenis === 'foto') discardPhoto(t.isi);
      ubahSusunan((s) => ({ ...s, tempelan: s.tempelan.filter((i) => i.id !== p.id) }));
    } else if (p.jenis === 'geser') {
      ubahSusunan((s) => ubahGeseran(s, namaTema, p, { sembunyi: true }));
      toast('Disembunyikan. Bisa ditampilkan lagi dari panel Bagian.');
    }
    setSelected(undefined);
    setPilihan(undefined);
  };

  const gandakan = () => {
    const t = pilihan?.jenis === 'tempel' && susunan.tempelan.find((i) => i.id === pilihan.id);
    if (!t) return;
    if (susunan.tempelan.length >= MAKS_TEMPELAN) {
      toast.info(`Hiasan paling banyak ${MAKS_TEMPELAN}.`);
      return;
    }
    const id = crypto.randomUUID();
    ubahSusunan((s) => ({ ...s, tempelan: [...s.tempelan, { ...t, id, x: t.x + 5, y: t.y + 5 }] }));
    setPilihan({ jenis: 'tempel', id });
  };

  const lihatBagian = (id: string) => {
    setShowCover(id === 'cover');
    setPart(undefined);
    setTimeout(() => {
      const layar = layarKanvas();
      const el = layar?.querySelector(`[data-susun="${id}"]`);
      if (layar && el) scrollToTarget(layar, el, 'start');
    }, 150);
  };

  const saveTheme = async (theme: typeof product) => {
    const before = product;
    setChangingTheme(true);
    try {
      const res = await fetch(`/api/invitation/${data.invitationId}/theme`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: theme.productId }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Tema gagal diganti. Coba lagi.');
      setProduct(theme);
      setTrying(undefined);
      mutate((key) => Array.isArray(key) && key[0] === 'user-invitations');
      toast.success(`Undanganmu sekarang pakai tema ${theme.productName}`, {
        action: { label: 'Kembalikan', onClick: () => saveThemeRef.current(before) },
      });
    } catch (error) {
      toast.error(error instanceof TypeError ? 'Koneksi terputus. Tema belum diganti.' : (error as Error).message);
    } finally {
      setChangingTheme(false);
    }
  };
  const saveThemeRef = useRef(saveTheme);
  saveThemeRef.current = saveTheme;

  const tabs = TABS.filter((t) => isOwner || !('ownerOnly' in t));
  const title = ISIAN[tab] || TABS.find((t) => t.id === tab)!.title;

  const isianCepat = field && selected?.from === 'canvas' && (
    <QuickEdit
      field={field} invitationId={data.invitationId} version={version}
      onChange={(value) => update((prev) => field.set(prev, value), field.kind === 'photo' ? '' : field.name)}
      onClose={() => pilih(undefined)}
      onMore={() => openTab(field.tab, field.name.startsWith('gallery-') ? undefined : field.name)}
    />
  );

  const atur: AturBagian = {
    onUbah: (baru, kunci) => ubahSusunan((s) => ({ ...s, bagian: baru }), kunci),
    onPindah: (id, ke) => {
      const sisa = bagian.filter((b) => b.id !== id);
      ubahSusunan((s) => ({ ...s, bagian: [...sisa.slice(0, ke), bagian.find((b) => b.id === id)!, ...sisa.slice(ke)] }));
      lihatBagian(id);
    },
    onLepas: (b) => {
      if (bagianBaru(b)) b.foto?.forEach(discardPhoto);
      ubahSusunan((s) => ({ ...s, bagian: bagianBaru(b) ? bagian.filter((x) => x.id !== b.id) : bagian.map((x) => (x.id === b.id ? { ...x, sembunyi: true } : x)) }));
      if (pilihan?.jenis === 'bagian' && pilihan.bagian === b.id) pilih(undefined);
    },
    onBuka: openTab,
  };

  const panelPilihan = pilihan && (
    <PanelPilihan
      pilihan={pilihan} data={data} susunan={susunan} bagian={bagian} tema={namaTema} isDesktop={!!isDesktop} menutupi={menutupi} isian={isianCepat || undefined}
      tumpukan={tumpukan} kelompok={kelompok} onKelompok={setKelompok} onPilih={pilih} onUbah={ubahSusunan} onHapus={() => hapusPilihan(pilihan)} onGandakan={gandakan} atur={atur}
    />
  );

  const status = (
    <span role='status' className='flex items-center gap-1.5 text-sm text-gray-400'>
      {save.status === 'saving' && <><Loader2 size={14} className='animate-spin' /> Menyimpan…</>}
      {save.status === 'saved' && <><Check size={14} className='text-green-400' /> Tersimpan</>}
      {save.status === 'error' && <span className='flex items-center gap-1.5 text-red-300'><TriangleAlert size={14} /> Belum tersimpan</span>}
    </span>
  );

  const panelBody = (
    // relative: input foto yang tersembunyi (sr-only) ikut area ini. Tanpa itu, fokus ke sana menggeser seluruh halaman.
    <div
      ref={panel} key={tab} className='relative min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-10 md:p-5'
      onFocusCapture={(e) => {
        const name = e.target.id.startsWith('isi-') ? e.target.id.slice(4) : '';
        if (fields.some((f) => f.name === name)) setSelected({ name, from: 'panel' });
      }}
    >
      {tab === 'overview' && <EditorOverview missing={missing} isNew={isNew} onOpen={openTab} onShare={isOwner ? () => openTab('share') : undefined} />}
      {tab === 'theme' && (
        <EditorThemes
          current={product?.productId} shown={(trying || product)?.productId}
          onTry={isOwner ? (theme) => {
            pilih(undefined);
            setTrying(theme.productId === product?.productId ? undefined : { ...product, ...theme });
          } : undefined}
          warna={<WarnaSemua susunan={susunan} tema={namaTema} invitationId={data.invitationId} onUbah={ubahSusunan} />}
        />
      )}
      {tab === 'bagian' && (
        <EditorBagian
          data={data} bagian={bagian} diubah={susunan.bagian.length > 0} atur={atur} onAsli={() => ubahSusunan((s) => ({ ...s, bagian: [] }))}
          onPilih={(id) => {
            lihatBagian(id);
            pilih({ jenis: 'bagian', bagian: id });
          }}
        />
      )}
      {tab === 'hiasan' && (
        <EditorHiasan
          invitationId={data.invitationId} susunan={susunan} bagian={bagian} events={data.invitationEvent || []} tema={namaTema}
          onTambah={tambahTempelan} onUbah={ubahSusunan} onHapus={hapusPilihan}
          onPilih={(p) => {
            const tempat = p.jenis === 'tempel' && susunan.tempelan.find((t) => t.id === p.id)?.bagian;
            setShowCover(tempat === 'cover');
            setIsSheetOpen(false);
            setPilihan(p);
            // Menunggu pembuka dan isi undangan bergantian tampil
            setTimeout(() => {
              const layar = layarKanvas();
              const el = layar && cariEl(layar, p);
              if (layar && el) scrollToTarget(layar, el);
            }, 150);
          }}
        />
      )}
      {tab === 'basic' && (
        <EditorBasic data={data} onTitleChange={(eventTitle) => update((prev) => ({ ...prev, eventTitle }), 'eventTitle')} onChange={patchUser} />
      )}
      {tab === 'event' && (
        <EditorEvent
          key={version} events={data.invitationEvent}
          onChange={(invitationEvent) => update((prev) => ({ ...prev, invitationEvent }), `event-${invitationEvent.length}-${selected?.name}`)}
        />
      )}
      {tab === 'gallery' && (
        <EditorGallery
          photos={data.invitationDataUser.galleryPhotos || []}
          folder={`invitations/${data.invitationId}/gallery`}
          onChange={(galleryPhotos) => patchUser({ galleryPhotos })}
        />
      )}
      {tab === 'story' && (
        <EditorLoveStory
          moments={data.invitationDataUser.loveStory || []}
          onChange={(loveStory) => patchUser({ loveStory })}
        />
      )}
      {tab === 'gift' && (
        <EditorGift
          data={data.invitationGift}
          hasTwoOwners={toCategory(data.eventCategory) === 'wedding'}
          onChange={(invitationGift) => update((prev) => ({ ...prev, invitationGift }), selected?.name && `gift-${selected.name}`)}
        />
      )}
      {tab === 'share' && isOwner && <EditorShare data={data} onSlugSaved={setInvitationUrl} />}
    </div>
  );

  const canvas = isDesktop !== undefined && !isTrying && (
    <EditorCanvas
      data={shown} fields={fields} selected={pilihan ? undefined : field?.name} part={part} isDesktop={isDesktop}
      showCover={showCover} onShowCover={(show) => {
        setSelected(undefined);
        setPilihan(undefined);
        setPart(undefined);
        setShowCover(show);
      }}
      susun={{ susunan, tema: namaTema, pilihan, onPilih: pilih, onKetik: ketik, onUbah: ubahSusunan, onHapus: () => pilihan && hapusPilihan(pilihan), onMenutupi: setMenutupi, onTambah: tambahTempelan }}
      notice={trying && (
        <div className='pointer-events-auto flex items-center justify-between gap-2 rounded-2xl border border-white/15 bg-gray-900 p-2 shadow-lg'>
          <p className='pl-2 text-sm'>Mencoba <strong className='block md:inline'>{trying.productName}</strong></p>
          <div className='flex gap-2'>
            <button onClick={() => setTrying(undefined)} disabled={changingTheme} className='min-h-11 rounded-xl px-3 text-sm font-semibold hover:bg-white/10'>Batal</button>
            <button onClick={() => saveTheme(trying)} disabled={changingTheme} className='flex min-h-11 items-center gap-2 rounded-xl bg-pink-600 px-4 text-sm font-semibold text-white hover:bg-pink-500'>
              {changingTheme && <Loader2 size={16} className='animate-spin' />} Pakai tema ini
            </button>
          </div>
        </div>
      )}
    />
  );

  const kanvas = <SusunContext value={setUrutanTema}><div className={`flex min-h-0 min-w-0 flex-1 ${!isDesktop && (pilihan || isSheetOpen) ? 'kanvas-sempit' : ''}`}>{canvas}</div></SusunContext>;

  const rail = (
    <nav
      aria-label='Bagian undangan'
      className={isDesktop
        ? 'flex w-20 flex-shrink-0 flex-col gap-1 overflow-y-auto border-r border-white/10 bg-gray-900 p-2'
        : 'scrollbar-hide flex flex-shrink-0 overflow-x-auto border-t border-white/10 bg-gray-900 px-1 pb-[env(safe-area-inset-bottom)]'}
    >
      {tabs.map(({ id, label, icon: Icon }) => {
        const count = id === 'overview' ? missing.length : 0;
        const isActive = (tab === id || (id === 'overview' && !!ISIAN[tab])) && (isDesktop ? isPanelOpen && !pilihan : isSheetOpen);
        return (
          <button
            key={id} onClick={() => clickTab(id)} aria-expanded={isActive}
            aria-label={count ? `${label}, ${count} belum diisi` : label}
            className={`flex min-h-16 min-w-16 flex-1 flex-shrink-0 flex-col items-center justify-center gap-1 rounded-xl text-xs font-medium md:flex-none ${
              isActive ? 'bg-pink-500/15 text-pink-400' : 'text-gray-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <span className='relative'>
              <Icon size={20} aria-hidden='true' />
              {count > 0 && (
                <span aria-hidden='true' className='absolute -right-4 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-bold text-[#1d2b6b]'>{count}</span>
              )}
            </span>
            {label}
          </button>
        );
      })}
    </nav>
  );

  const panelHeader = (
    <div className={`flex flex-shrink-0 items-center gap-1 border-b border-white/10 py-1 pr-2 ${ISIAN[tab] ? 'pl-2' : 'pl-4 md:pl-5'}`}>
      {ISIAN[tab] && <button onClick={() => openTab('overview')} aria-label='Kembali ke isi undangan' className={iconButton}><ArrowLeft size={20} /></button>}
      <h2 className='judul flex-1 text-2xl'>{title}</h2>
      <button onClick={() => { setIsPanelOpen(false); setIsSheetOpen(false); }} aria-label='Tutup panel' className={iconButton}><X size={20} /></button>
    </div>
  );

  return (
    <div
      className={`${appFont} fixed inset-x-0 top-0 flex h-dvh flex-col overflow-hidden bg-gray-900 text-white`}
      style={typing && !isDesktop ? { height: typing.height, top: typing.top } : undefined}
    >
      <div inert={isTrying} className='flex min-h-0 flex-1 flex-col'>
        <header className='flex flex-shrink-0 items-center gap-1 border-b border-white/10 px-2 py-1.5 md:gap-2 md:px-3'>
          <Link href='/dashboard' aria-label='Kembali ke dashboard' className={iconButton}><ArrowLeft size={20} /></Link>
          <div className='min-w-0 flex-1 md:flex md:items-center md:gap-4'>
            <h1 className='truncate text-base font-bold md:text-xl'>{invitationTitle(data)}</h1>
            {status}
          </div>
          <button onClick={undo} disabled={!canUndo} aria-label='Urungkan' title='Urungkan (Ctrl+Z)' className={iconButton}><Undo2 size={20} /></button>
          <button onClick={redo} disabled={!canRedo} aria-label='Ulangi' title='Ulangi (Ctrl+Y)' className={iconButton}><Redo2 size={20} /></button>
          <button
            onClick={() => { setSelected(undefined); setPilihan(undefined); setIsTrying(true); }}
            aria-label='Coba undangan'
            className='ml-1 flex min-h-11 min-w-11 flex-shrink-0 items-center justify-center gap-2 rounded-xl bg-pink-600 text-sm font-semibold text-white hover:bg-pink-500 md:px-5'
          >
            <Play size={18} aria-hidden='true' /> <span className='hidden md:inline'>Coba undangan</span>
          </button>
        </header>
        {save.status === 'error' && (
          <p role='alert' className='flex flex-shrink-0 items-center gap-3 border-b border-white/10 bg-red-500/10 px-4 py-1 text-sm text-red-300'>
            <span className='flex-1'>{save.message}</span>
            <button onClick={save.retry} className='min-h-11 font-semibold underline underline-offset-2'>Coba lagi</button>
          </p>
        )}

        {isDesktop === undefined ? <div className='flex-1' /> : isDesktop ? (
          <div className='flex min-h-0 flex-1'>
            {rail}
            {isPanelOpen && (
              <section aria-label={title} className='flex w-80 flex-shrink-0 flex-col border-r border-white/10 bg-gray-900 lg:w-96'>
                {panelPilihan || <>{panelHeader}{panelBody}</>}
              </section>
            )}
            {kanvas}
          </div>
        ) : (
          <>
            {kanvas}
            {pilihan && !isSheetOpen && <div className='editor-naik z-20 flex-shrink-0 border-t border-white/15 bg-gray-900 pb-[env(safe-area-inset-bottom)]'>{panelPilihan}</div>}
            {isSheetOpen && (
              <section aria-label={title} className='editor-naik z-20 flex h-[58%] flex-shrink-0 flex-col rounded-t-2xl border-t border-white/15 bg-gray-900'>
                {panelHeader}
                {panelBody}
              </section>
            )}
            {!(pilihan && !isSheetOpen) && !typing && rail}
          </>
        )}
      </div>
      {isTrying && isDesktop !== undefined && <TryOut data={shown} isDesktop={isDesktop} onClose={() => setIsTrying(false)} />}
    </div>
  );
}
