'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { mutate } from 'swr';
import { ArrowLeft, Check, Loader2, Palette } from 'lucide-react';
import CategoryPicker from './CategoryPicker';
import ThemeCover from '@/components/catalogue/ThemeCover';
import ThemePreview from '@/components/invitation/ThemePreview';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import ModeSwitch from '@/components/layout/ModeSwitch';
import { appFont } from '@/lib/siteFont';
import { useCurrentUser, useProducts, useUserInvitations } from '@/hooks/useData';
import { CATEGORY_INFO, EVENT_CATEGORIES, type EventCategory } from '@/lib/eventCategory';
import { fromWibInput, toWibInput } from '@/lib/eventTime';
import { DRAFT_ID } from '@/lib/invitation';
import { formatPrice } from '@/lib/price';
import type { AllInvitationData, Product } from '@/types/interface';

const STORAGE_KEY = 'undangan-baru';
const EMPTY = { name: '', partnerName: '', date: '', time: '', location: '' };
type Fields = typeof EMPTY;
type Errors = Partial<Record<keyof Fields, string>>;

function validate(fields: Fields, isWedding: boolean): Errors {
  const errors: Errors = {};
  if (!fields.name.trim()) errors.name = 'Nama wajib diisi.';
  if (isWedding && !fields.partnerName.trim()) errors.partnerName = 'Nama wajib diisi.';
  if (!fields.date) errors.date = 'Pilih tanggal acara.';
  else if (fields.date < toWibInput(new Date().toISOString()).slice(0, 10)) errors.date = 'Tanggal ini sudah lewat.';
  if (!fields.time) errors.time = 'Isi jam mulai.';
  return errors;
}

function toPreview(category: EventCategory, fields: Fields, product: Product): AllInvitationData {
  const isWedding = category === 'wedding';
  const { titleFor } = CATEGORY_INFO[category];
  const name = fields.name.trim();
  const now = new Date().toISOString();
  const startTime = fromWibInput(`${fields.date}T${fields.time}`);
  const base = { invitationId: DRAFT_ID, createdAt: now, updatedAt: now };
  return {
    ...base,
    userId: '', invitationUrl: '', invitationStatus: 'draft', viewCount: 0, isDeleted: false, product,
    eventCategory: category,
    eventTitle: isWedding ? null : titleFor?.(name) || name,
    invitationDataUser: {
      ...base, dataId: '', isDeleted: false, galleryPhotos: [], loveStory: [],
      groomFullName: name, groomNickName: name,
      brideFullName: fields.partnerName.trim(), brideNickName: fields.partnerName.trim(),
    },
    invitationEvent: [{
      ...base, eventId: DRAFT_ID, eventType: isWedding ? 'RESEPSI' : 'OTHER', location: fields.location.trim(),
      locationDetail: '', mapsUrl: '', startTime, endTime: startTime,
    }],
    invitationGift: { ...base, giftId: '', address: '', invitationGiftBank: [], invitationGiftWallet: [] },
  };
}

function Field({
  id, label, error, hint, ...input
}: { id: string; label: string; error?: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const note = error || hint;
  return (
    <div>
      <label htmlFor={id} className='mb-2 block text-sm font-medium text-gray-200'>{label}</label>
      <input
        id={id}
        name={id}
        aria-invalid={!!error}
        aria-describedby={note ? `${id}-note` : undefined}
        className={`w-full min-h-12 rounded-xl border bg-gray-800 px-4 text-base text-white [color-scheme:dark] placeholder:text-gray-500 focus:outline-none focus:border-pink-500 ${
          error ? 'border-red-400' : 'border-gray-600'
        }`}
        {...input}
      />
      {note && (
        <p id={`${id}-note`} className={`mt-2 text-sm ${error ? 'text-red-300' : 'text-gray-400'}`}>{note}</p>
      )}
    </div>
  );
}

const mainButton =
  'flex w-full items-center justify-center gap-2 min-h-12 rounded-xl bg-pink-600 px-6 font-semibold text-white transition-colors hover:bg-pink-500 disabled:opacity-60';

export default function CreateInvitation() {
  const router = useRouter();
  const params = useSearchParams();
  const { data: user, isLoading: loadingUser } = useCurrentUser();
  const { data: invitations, isLoading: loadingInvitations } = useUserInvitations(user?.id);
  const products = useProducts();

  const [fields, setFields] = useState<Fields | null>(null); // null = isian tersimpan belum dibaca
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  const categoryParam = params.get('category') as EventCategory;
  const category = EVENT_CATEGORIES.includes(categoryParam) ? categoryParam : null;
  const isWedding = category === 'wedding';
  // Pilihan terakhir menang atas URL: langkah sebelumnya di riwayat browser masih memuat tema lama
  const [chosenTheme, setChosenTheme] = useState('');
  const themeParam = chosenTheme || params.get('theme') || '';
  // Datang dari halaman tema: temanya tidak ditanyakan lagi, tapi masih bisa diganti
  const [choosingTheme, setChoosingTheme] = useState(!themeParam);
  const ready = !!category && !!fields && Object.keys(validate(fields, isWedding)).length === 0;
  // Langkah ada di URL supaya tombol kembali di HP bekerja; isinya tetap diperiksa
  const step = !category ? 1 : params.get('step') === 'tema' && ready ? 3 : 2;

  useEffect(() => {
    try {
      setFields({ ...EMPTY, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') });
    } catch {
      setFields(EMPTY);
    }
  }, []);

  useEffect(() => {
    if (!loadingUser && !user) {
      router.replace(`/sign-in?next=${encodeURIComponent(`/create?${params}`)}`);
    }
  }, [loadingUser, user, params, router]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  const goTo = (changes: Record<string, string>) => {
    const query = new URLSearchParams(params);
    if (chosenTheme) query.set('theme', chosenTheme);
    for (const [key, value] of Object.entries(changes)) query.set(key, value);
    router.push(`/create?${query}`);
  };

  const change = (key: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = { ...(fields || EMPTY), [key]: e.target.value };
    setFields(next);
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {}
  };

  const submitFields = (e: React.FormEvent) => {
    e.preventDefault();
    const found = validate(fields!, isWedding);
    setErrors(found);
    const first = Object.keys(EMPTY).find((key) => found[key as keyof Fields]);
    if (first) formRef.current?.querySelector<HTMLInputElement>(`#${first}`)?.focus();
    else goTo({ step: 'tema' });
  };

  const themes = products.data || [];
  const pickedTheme = themes.find((p) => p.productId === themeParam || p.productName === themeParam);
  const theme = pickedTheme || themes[0];
  const showThemes = choosingTheme || !pickedTheme;
  const chooseTheme = (id: string) => {
    setChosenTheme(id);
    const query = new URLSearchParams(params);
    query.set('theme', id);
    router.replace(`/create?${query}`, { scroll: false }); // replace: ganti tema bukan langkah baru untuk tombol kembali
  };

  const create = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/invitation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, ...fields, productId: theme.productId }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(result.error || 'Undangan gagal dibuat. Silakan coba lagi.');
      localStorage.removeItem(STORAGE_KEY);
      mutate(['user-invitations', user?.id]);
      router.replace(`/invitation/${result.invitationId}/preview?baru=1`);
    } catch (error) {
      setSubmitError(
        error instanceof TypeError
          ? 'Koneksi terputus. Isianmu masih tersimpan, silakan coba lagi.'
          : (error as Error).message
      );
      setSubmitting(false);
    }
  };

  if (loadingUser || !user || !fields || loadingInvitations) {
    return (
      <div className={`${appFont} flex min-h-dvh items-center justify-center bg-gray-900`}>
        <Loader2 aria-label='Memuat' className='h-8 w-8 animate-spin text-pink-500' />
      </div>
    );
  }

  const drafts = (invitations || []).filter((i) => i.invitationStatus === 'draft').length;
  const info = category && CATEGORY_INFO[category];
  const titles = ['Mau bikin acara apa?', isWedding ? 'Siapa yang mau nikah?' : 'Ceritakan acaranya', showThemes ? 'Pilih tema' : 'Ini dia undanganmu'];

  return (
    <div className={`${appFont} kertas-polos min-h-dvh text-white`}>
      <header className='mx-auto flex max-w-5xl items-center justify-between px-4 py-4'>
        {step === 1 ? (
          <Link
            href={pickedTheme ? `/dashboard/catalogue/${encodeURIComponent(pickedTheme.productName)}` : '/dashboard'}
            className='flex min-h-11 items-center gap-2 text-sm text-gray-300 hover:text-white'
          >
            <ArrowLeft size={18} /> {pickedTheme ? `Tema ${pickedTheme.productName}` : 'Dashboard'}
          </Link>
        ) : (
          <button
            onClick={() => (step === 3 ? goTo({ step: 'data' }) : router.push(`/create${themeParam ? `?theme=${themeParam}` : ''}`))}
            className='flex min-h-11 items-center gap-2 text-sm text-gray-300 hover:text-white'
          >
            <ArrowLeft size={18} /> Kembali
          </button>
        )}
        <div className='flex items-center gap-2'>
          <p className='text-sm text-gray-400'>Langkah {step} dari 3</p>
          <ModeSwitch />
        </div>
      </header>

      <main className={`mx-auto px-4 pb-32 pt-4 ${step === 2 ? 'max-w-lg' : 'max-w-5xl'}`}>
        <div className='mb-6'>
          <h1 className='text-balance'>{titles[step - 1]}</h1>
          {pickedTheme && !showThemes && step < 3 && (
            <p className='mt-2 flex items-center gap-2 text-gray-300'>
              <Palette size={18} className='text-pink-400' aria-hidden='true' /> Memakai tema {pickedTheme.productName}
            </p>
          )}
        </div>

        {drafts >= 3 ? (
          <div className='max-w-lg rounded-2xl border border-gray-700 bg-gray-800 p-5'>
            <p className='text-gray-200'>
              Kamu sudah punya {drafts} undangan yang belum aktif. Aktifkan salah satu dulu, baru bikin yang baru.
            </p>
            <Link href='/dashboard' className={`${mainButton} mt-5`}>Lihat undangan saya</Link>
          </div>
        ) : step === 1 ? (
          <CategoryPicker theme={themeParam} />
        ) : step === 2 ? (
          <form ref={formRef} onSubmit={submitFields} noValidate className='space-y-6'>
            <Field
              id='name' label={info!.nameLabel} placeholder={info!.namePlaceholder} maxLength={100} autoComplete='off'
              value={fields.name} onChange={change('name')} error={errors.name}
            />
            {isWedding && (
              <Field
                id='partnerName' label='Nama panggilan mempelai wanita' placeholder='Siti' maxLength={100} autoComplete='off'
                value={fields.partnerName} onChange={change('partnerName')} error={errors.partnerName}
              />
            )}
            <div className='grid grid-cols-1 gap-6 sm:grid-cols-2'>
              <Field id='date' type='date' label='Tanggal acara' value={fields.date} onChange={change('date')} error={errors.date} />
              <Field id='time' type='time' label='Jam mulai (WIB)' value={fields.time} onChange={change('time')} error={errors.time} />
            </div>
            <Field
              id='location' label='Lokasi (boleh diisi nanti)' placeholder='Gedung Serbaguna Melati' maxLength={200}
              value={fields.location} onChange={change('location')}
            />
            <button type='submit' className={mainButton}>{showThemes ? 'Lanjut pilih tema' : 'Lihat undangan'}</button>
            <p className='text-center text-sm text-gray-400'>Foto, peta, dan info kado bisa menyusul setelah undangannya jadi.</p>
          </form>
        ) : products.isLoading ? (
          <Loader2 aria-label='Memuat tema' className='mx-auto my-24 h-8 w-8 animate-spin text-pink-500' />
        ) : !theme ? (
          <LoadError message='Tema gagal dimuat.' busy={products.isValidating} onRetry={() => products.mutate()} />
        ) : (
          <div className='grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,1fr)_380px]'>
            <div className='flex flex-col gap-6'>
              {!showThemes && (
                <div className='flex items-center justify-between gap-3 rounded-2xl border border-gray-700 bg-gray-800 p-4'>
                  <span>
                    <span className='block font-semibold'>Tema {theme.productName}</span>
                    <span className='block text-sm text-gray-400'>{formatPrice(theme.basePriceNoPhoto)}</span>
                  </span>
                  <button
                    onClick={() => setChoosingTheme(true)}
                    className='min-h-11 rounded-xl border border-gray-600 px-4 text-sm font-semibold hover:border-pink-500'
                  >
                    Ganti tema
                  </button>
                </div>
              )}
              {showThemes && <div role='radiogroup' aria-label='Tema' className='-mx-4 flex gap-3 overflow-x-auto px-4 pb-1 scrollbar-hide md:mx-0 md:grid md:grid-cols-3 md:px-0'>
                {themes.map((item) => {
                  const selected = item.productId === theme.productId;
                  return (
                    <button
                      key={item.productId}
                      role='radio'
                      aria-checked={selected}
                      onClick={() => chooseTheme(item.productId)}
                      className={`w-28 flex-shrink-0 overflow-hidden rounded-xl border-2 text-left transition-colors md:w-auto ${
                        selected ? 'border-pink-500 bg-pink-500/10' : 'border-gray-700 bg-gray-800 hover:border-gray-500'
                      }`}
                    >
                      <span className='relative block aspect-[4/5]'>
                        <ThemeCover src={item.coverImage} name={item.productName} className='object-top' />
                        {selected && (
                          <span className='absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-pink-600'>
                            <Check size={16} aria-hidden='true' />
                          </span>
                        )}
                      </span>
                      <span className='block p-3'>
                        <span className='block text-sm font-semibold'>{item.productName}</span>
                        <span className='block text-sm text-gray-400'>{formatPrice(item.basePriceNoPhoto)}</span>
                      </span>
                    </button>
                  );
                })}
              </div>}
              <div className='fixed inset-x-0 bottom-0 z-50 border-t border-gray-700 bg-gray-900 p-4 md:static md:border-0 md:bg-transparent md:p-0'>
                {submitError && <p role='alert' className='mb-3 text-sm text-red-300'>{submitError}</p>}
                <button onClick={create} disabled={submitting} className={mainButton}>
                  {submitting && <Loader2 size={18} className='animate-spin' />}
                  {submitting ? 'Membuat undangan…' : 'Buat undangan'}
                </button>
                <p className='mt-2 text-center text-sm text-gray-400'>Belum perlu bayar. Nanti saja, kalau sudah mau disebar.</p>
              </div>
            </div>
            <div className='h-[560px] md:h-[720px]'>
              <ThemePreview key={theme.productId} data={toPreview(category!, fields, theme)} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
