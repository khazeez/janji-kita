'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Calendar, Check, Eye, Gift, Image as ImageIcon, ListChecks, Loader2, Users } from 'lucide-react';
import ThemePreview from '@/components/invitation/ThemePreview';
import { useAutosave } from '@/hooks/useAutosave';
import { useCurrentUser } from '@/hooks/useData';
import { toCategory } from '@/lib/eventCategory';
import { invitationTitle } from '@/lib/invitation';
import type { AllInvitationData, InvitationDataUser } from '@/types/interface';
import EditorBasic from '../editor-ui/EditorBasic';
import EditorEvent from '../editor-ui/EditorEvent';
import EditorGallery from '../editor-ui/EditorGallery';
import EditorGift from '../editor-ui/EditorGift';
import EditorOverview from '../editor-ui/EditorOverview';
import EditorSlug from '../editor-ui/EditorSlug';

export type EditorTab = 'overview' | 'basic' | 'event' | 'gallery' | 'gift';

// Musik dan cerita belum ada di sini: kolom musik belum ada di database, dan tema belum menampilkan cerita
const TABS = [
  { id: 'overview', label: 'Lengkapi', icon: ListChecks },
  { id: 'basic', label: 'Nama', icon: Users },
  { id: 'event', label: 'Acara', icon: Calendar },
  { id: 'gallery', label: 'Galeri', icon: ImageIcon },
  { id: 'gift', label: 'Hadiah', icon: Gift },
] as const;

export default function InvitationEditor({ data: initialData, isNew }: { data: AllInvitationData; isNew: boolean }) {
  const router = useRouter();
  const { data: user, isLoading: loadingUser } = useCurrentUser();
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

  // Tema berat, jadi dipasang hanya kalau terlihat
  const [isDesktop, setIsDesktop] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!loadingUser && !user) router.replace(`/sign-in?next=${encodeURIComponent(window.location.pathname)}`);
  }, [loadingUser, user, router]);

  const patchUser = useCallback(
    (patch: Partial<InvitationDataUser>) =>
      setData((prev) => ({ ...prev, invitationDataUser: { ...prev.invitationDataUser, ...patch } })),
    []
  );

  if (!user) return <div className='min-h-dvh bg-gray-900' />;
  if (data.userId !== user.id) {
    return (
      <div className='flex min-h-dvh flex-col items-center justify-center gap-5 bg-gray-900 px-4 text-center text-white'>
        <p className='text-xl font-bold'>Undangan ini milik akun lain.</p>
        <Link href='/dashboard' className='rounded-xl bg-pink-600 px-6 py-3 font-semibold hover:bg-pink-500'>Kembali ke dashboard</Link>
      </div>
    );
  }

  const coverToggle = (
    <button
      onClick={() => setFromCover(!fromCover)}
      className='min-h-11 rounded-full border border-white/20 bg-gray-900/80 px-5 text-sm font-medium text-white hover:border-white/50'
    >
      {fromCover ? 'Lihat isi' : 'Lihat pembuka'}
    </button>
  );

  return (
    <div className='flex h-dvh flex-col bg-gray-900 text-white [color-scheme:dark] md:flex-row'>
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

        <nav aria-label='Bagian undangan' className='flex border-b border-white/10'>
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              aria-current={tab === id ? 'page' : undefined}
              className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-1 border-b-2 text-xs font-medium ${
                tab === id ? 'border-pink-500 text-white' : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              <Icon size={18} aria-hidden='true' /> {label}
            </button>
          ))}
        </nav>

        <div key={tab} className='flex-1 overflow-y-auto p-4 pb-16 md:p-6'>
          {tab === 'overview' && (
            <EditorOverview data={data} isNew={isNew} onOpenTab={setTab} onPreview={() => setShowPreview(true)} />
          )}
          {tab === 'basic' && (
            <div className='space-y-10'>
              <EditorBasic
                data={data}
                onTitleChange={(eventTitle) => setData((prev) => ({ ...prev, eventTitle }))}
                onChange={patchUser}
              />
              <EditorSlug
                invitationId={data.invitationId}
                slug={data.invitationUrl}
                isActive={data.invitationStatus === 'published'}
                onSaved={(invitationUrl) => setData((prev) => ({ ...prev, invitationUrl }))}
              />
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
              data={data.invitationDataUser}
              invitationId={data.invitationId}
              onChange={({ galleryPhotos }) => patchUser({ galleryPhotos })}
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
          <div className='min-h-0 w-full flex-1'><ThemePreview data={data} startOpen={!fromCover} /></div>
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
          <div className='min-h-0 flex-1'><ThemePreview data={data} startOpen={!fromCover} /></div>
        </div>
      )}
    </div>
  );
}
