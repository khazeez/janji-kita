'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Calendar, Check, Eye, Gift, Image as ImageIcon, ListChecks, Loader2, Users } from 'lucide-react';
import { appFont } from '@/lib/siteFont';
import ThemePreview, { type PreviewPart } from '@/components/invitation/ThemePreview';
import { useAutosave } from '@/hooks/useAutosave';
import { getMissing, type Missing } from '@/lib/completeness';
import { toCategory } from '@/lib/eventCategory';
import { invitationTitle } from '@/lib/invitation';
import type { AllInvitationData, InvitationDataUser } from '@/types/interface';
import EditorBasic from '../editor-ui/EditorBasic';
import EditorEvent from '../editor-ui/EditorEvent';
import EditorGallery from '../editor-ui/EditorGallery';
import EditorGift from '../editor-ui/EditorGift';
import EditorOverview from '../editor-ui/EditorOverview';
import EditorSlug from '../editor-ui/EditorSlug';
import { fieldId } from '../editor-ui/fields';

type EditorTab = 'overview' | Missing['tab'];

// Musik dan cerita belum ada di sini: kolom musik belum ada di database, dan tema belum menampilkan cerita
const TABS = [
  { id: 'overview', label: 'Lengkapi', icon: ListChecks },
  { id: 'basic', label: 'Nama', icon: Users },
  { id: 'event', label: 'Acara', icon: Calendar },
  { id: 'gallery', label: 'Galeri', icon: ImageIcon },
  { id: 'gift', label: 'Hadiah', icon: Gift },
] as const;

const PREVIEW_PART: Record<EditorTab, PreviewPart> = { overview: 'top', basic: 'top', event: 'event', gallery: 'gallery', gift: 'gift' };

export default function InvitationEditor({ data: initialData, isNew, isOwner }: {
  data: AllInvitationData;
  isNew: boolean;
  isOwner: boolean;
}) {
  const [data, setData] = useState<AllInvitationData>({
    ...initialData,
    invitationGift: initialData.invitationGift ?? {
      giftId: '', invitationId: initialData.invitationId, address: '', invitationGiftBank: [], invitationGiftWallet: [], createdAt: '', updatedAt: '',
    },
  });
  const [tab, setTab] = useState<EditorTab>('overview');
  const [showPreview, setShowPreview] = useState(isNew); // di HP pratinjau menutupi layar
  const [fromCover, setFromCover] = useState(false);
  const save = useAutosave(data);
  const missing = useMemo(() => getMissing(data), [data]);

  // Dari daftar kelengkapan: buka tab-nya lalu langsung ke isian yang kosong
  const [target, setTarget] = useState<string>();
  const open = (next: Missing['tab'], field?: string) => {
    setTab(next);
    setTarget(field);
  };
  useEffect(() => {
    if (!target) return;
    const element = document.getElementById(fieldId(target));
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: 'center' });
    setTarget(undefined);
  }, [target]);

  // Tema berat, jadi dipasang hanya kalau terlihat
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const patchUser = useCallback(
    (patch: Partial<InvitationDataUser>) =>
      setData((prev) => ({ ...prev, invitationDataUser: { ...prev.invitationDataUser, ...patch } })),
    []
  );

  const coverToggle = (
    <button
      onClick={() => setFromCover(!fromCover)}
      className='min-h-11 rounded-full border border-white/20 bg-gray-900/80 px-5 text-sm font-medium text-white hover:border-white/50'
    >
      {fromCover ? 'Lihat isi' : 'Lihat pembuka'}
    </button>
  );

  return (
    <div className={`${appFont} flex h-dvh flex-col bg-gray-900 text-white md:flex-row`}>
      <div inert={showPreview && !isDesktop} className='flex min-h-0 flex-1 flex-col md:max-w-xl md:border-r md:border-white/10'>
        <header className='flex items-center gap-3 border-b border-white/10 px-4 py-3'>
          <Link href='/dashboard' aria-label='Kembali ke dashboard' className='flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-white/5 hover:bg-white/10'>
            <ArrowLeft size={20} />
          </Link>
          <div className='min-w-0 flex-1'>
            <h1 className='truncate font-bold'>{invitationTitle(data)}</h1>
            <div role='status' className='flex items-center gap-1.5 text-sm'>
              {save.status === 'saving' && <><Loader2 size={14} className='animate-spin text-gray-400' /><span className='text-gray-400'>Menyimpan…</span></>}
              {save.status === 'saved' && <><Check size={14} className='text-green-400' /><span className='text-gray-400'>Tersimpan</span></>}
              {save.status === 'error' && (
                <span className='text-red-300'>
                  {save.message}{' '}
                  <button onClick={save.retry} className='font-semibold underline underline-offset-2'>Coba lagi</button>
                </span>
              )}
            </div>
          </div>
          <button
            onClick={() => setShowPreview(true)}
            className='flex min-h-11 flex-shrink-0 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold hover:bg-white/20 md:hidden'
          >
            <Eye size={18} /> Lihat
          </button>
        </header>

        <nav aria-label='Bagian undangan' className='order-last flex border-t border-white/10 bg-gray-900 pb-[env(safe-area-inset-bottom)] md:order-none md:border-b md:border-t-0 md:pb-0'>
          {TABS.map(({ id, label, icon: Icon }) => {
            const count = missing.filter((m) => m.tab === id).length;
            return (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-current={tab === id ? 'page' : undefined}
              className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-1 border-t-2 text-xs md:border-b-2 md:border-t-0 font-medium ${
                tab === id ? 'border-pink-500 text-white' : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              <span className='relative'>
                <Icon size={18} aria-hidden='true' />
                {count > 0 && (
                  <span className='absolute -right-4 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-amber-400 px-1 text-[11px] font-bold text-[#1d2b6b]'>
                    {count}<span className='sr-only'> belum diisi, </span>
                  </span>
                )}
              </span>
              {label}
            </button>
            );
          })}
        </nav>

        {/* relative: input foto yang tersembunyi (sr-only) ikut area ini. Tanpa itu, fokus ke sana menggeser seluruh halaman. */}
        <div key={tab} className='relative flex-1 overflow-y-auto p-4 pb-10 md:p-6'>
          {tab === 'overview' && (
            <EditorOverview
              data={data} missing={missing} isNew={isNew} isOwner={isOwner}
              onOpen={open} onPreview={() => setShowPreview(true)}
            />
          )}
          {tab === 'basic' && (
            <div className='space-y-10'>
              <EditorBasic
                data={data}
                onTitleChange={(eventTitle) => setData((prev) => ({ ...prev, eventTitle }))}
                onChange={patchUser}
              />
              {isOwner && <EditorSlug
                invitationId={data.invitationId}
                slug={data.invitationUrl}
                isActive={data.invitationStatus === 'published'}
                onSaved={(invitationUrl) => setData((prev) => ({ ...prev, invitationUrl }))}
              />}
            </div>
          )}
          {tab === 'event' && (
            <EditorEvent
              events={data.invitationEvent}
              onChange={(invitationEvent) => setData((prev) => ({ ...prev, invitationEvent }))}
            />
          )}
          {tab === 'gallery' && (
            <EditorGallery
              photos={data.invitationDataUser.galleryPhotos || []}
              folder={`invitations/${data.invitationId}/gallery`}
              onChange={(galleryPhotos) => patchUser({ galleryPhotos })}
            />
          )}
          {tab === 'gift' && (
            <EditorGift
              data={data.invitationGift}
              hasTwoOwners={toCategory(data.eventCategory) === 'wedding'}
              onChange={(invitationGift) => setData((prev) => ({ ...prev, invitationGift }))}
            />
          )}
        </div>
      </div>

      {isDesktop ? (
        <section aria-label='Pratinjau' className='flex flex-1 flex-col items-center bg-gray-950 py-4'>
          <div className='min-h-0 w-full flex-1'><ThemePreview data={data} startOpen={!fromCover} part={PREVIEW_PART[tab]} /></div>
          {coverToggle}
        </section>
      ) : showPreview && (
        <div role='dialog' aria-modal='true' aria-label='Pratinjau undangan' className='fixed inset-0 z-[2000] flex flex-col bg-gray-950'>
          <div className='flex items-center justify-between gap-3 px-4 py-3'>
            {coverToggle}
            <button onClick={() => setShowPreview(false)} className='min-h-11 rounded-full bg-pink-600 px-5 text-sm font-semibold hover:bg-pink-500'>
              {isNew ? 'Lengkapi' : 'Tutup'}
            </button>
          </div>
          <div className='min-h-0 flex-1'><ThemePreview data={data} startOpen={!fromCover} part={PREVIEW_PART[tab]} /></div>
        </div>
      )}
    </div>
  );
}
