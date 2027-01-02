'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { mutate } from 'swr';
import { ArrowLeft, Loader2, Palette } from 'lucide-react';
import CategoryPicker from './CategoryPicker';
import ThemeStep from './ThemeStep';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import ModeSwitch from '@/components/layout/ModeSwitch';
import { appFont } from '@/lib/appFont';
import { useAkun, useCurrentUser, useProducts } from '@/hooks/useData';
import { bolehPakai, menurutTingkat } from '@/lib/tingkat';
import { CATEGORY_INFO, EVENT_CATEGORIES, type EventCategory } from '@/lib/eventCategory';
import { fromWibInput, toWibInput } from '@/lib/eventTime';
import { DRAFT_ID } from '@/lib/invitation';
import type { AllInvitationData, Product } from '@/types/interface';

/** Kanvas kosong tidak ada di katalog, jadi kartunya dibuat di sini */
const KOSONG = { productId: 'kosong', productName: 'Kosong', coverImage: '', segmentation: 'minimalis', tier: 'bronze' } as Product;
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
        className={`coret min-h-12 w-full bg-(--lembar) px-4 text-base text-white placeholder:text-gray-400 focus:outline-2 focus:outline-pink-600 ${
          error ? 'border-red-400!' : ''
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
  const { data: akun } = useAkun(!!user);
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
    window.history.pushState(null, '', `/create?${query}`); // tanpa ke server: isi halamannya sudah ada di sini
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

  const semua = [KOSONG, ...(products.data || [])];
  const themes = semua.filter((p) => bolehPakai(p, akun)).sort(menurutTingkat);
  const dicari = semua.find((p) => p.productId === themeParam || p.productName === themeParam);
  const pickedTheme = themes.find((p) => p === dicari);
  /** Dipilih dari katalog, tapi belum dibeli */
  const terkunci = akun && dicari && !pickedTheme ? dicari : undefined;
  const theme = pickedTheme || themes[0];
  const showThemes = choosingTheme || !pickedTheme;
  const chooseTheme = (id: string) => {
    setChosenTheme(id);
    const query = new URLSearchParams(params);
    query.set('theme', id);
    // Bukan router.replace: itu memanggil server lagi tiap klik. replace: ganti tema bukan langkah baru untuk tombol kembali
    window.history.replaceState(null, '', `/create?${query}`);
  };

  const create = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/invitation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, ...fields, ...(theme === KOSONG ? { kosong: true } : { productId: theme.productId }) }),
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

  if (loadingUser || !user || !fields) {
    return (
      <div className={`${appFont} flex min-h-dvh items-center justify-center bg-gray-900`}>
        <Loader2 aria-label='Memuat' className='h-8 w-8 animate-spin text-pink-500' />
      </div>
    );
  }

  const isThemeStep = step === 3; // setinggi layar: pratinjau diam, hanya daftar temanya yang digulir
  const info = category && CATEGORY_INFO[category];
  const titles = ['Mau bikin acara apa?', isWedding ? 'Siapa yang mau nikah?' : 'Isi dasarnya dulu', showThemes ? 'Mulai dari mana?' : 'Siap disusun'];

  return (
    <div className={`${appFont} kertas-polos text-white ${isThemeStep ? 'flex h-dvh flex-col overflow-hidden' : 'min-h-dvh'}`}>
      <header className={`mx-auto flex w-full max-w-5xl flex-shrink-0 items-center justify-between px-4 ${isThemeStep ? 'py-2' : 'py-4'}`}>
        {step === 1 ? (
          <Link
            href={pickedTheme && pickedTheme !== KOSONG ? `/dashboard/catalogue/${encodeURIComponent(pickedTheme.productName)}` : '/dashboard'}
            className='flex min-h-11 items-center gap-2 text-sm text-gray-300 hover:text-white'
          >
            <ArrowLeft size={18} /> {pickedTheme && pickedTheme !== KOSONG ? pickedTheme.productName : 'Dashboard'}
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

      <main className={`mx-auto w-full ${isThemeStep ? 'flex min-h-0 max-w-5xl flex-1 flex-col md:px-4' : `px-4 pb-32 pt-4 ${step === 2 ? 'max-w-lg' : 'max-w-5xl'}`}`}>
        <div className={isThemeStep ? 'sr-only md:not-sr-only md:mb-4!' : 'mb-6'}>
          <h1 className='text-balance'>{titles[step - 1]}</h1>
          {pickedTheme && !showThemes && step < 3 && (
            <p className='mt-2 flex items-center gap-2 text-gray-300'>
              <Palette size={18} className='text-pink-400' aria-hidden='true' /> {pickedTheme === KOSONG ? 'Mulai dari halaman kosong' : `Memakai template ${pickedTheme.productName}`}
            </p>
          )}
        </div>

        {terkunci && !isThemeStep && (
          <p className='mb-6 max-w-lg text-gray-300'>Template {terkunci.productName} belum kamu miliki. <Link href={`/dashboard/catalogue/${encodeURIComponent(terkunci.productName)}`} className='font-semibold text-pink-400 underline underline-offset-4'>Lihat dulu</Link>, atau lanjut dengan template lain.</p>
        )}
        {step === 1 ? (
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
            <button type='submit' className={mainButton}>Lanjut</button>
            <p className='text-center text-sm text-gray-400'>Sisanya bisa diisi sambil menyusun desainnya.</p>
          </form>
        ) : products.isLoading || !akun ? (
          <Loader2 aria-label='Memuat template' className='mx-auto my-24 h-8 w-8 animate-spin text-pink-500' />
        ) : !theme ? (
          <LoadError message='Template gagal dimuat.' busy={products.isValidating} onRetry={() => products.mutate()} />
        ) : (
          <ThemeStep
            themes={themes} theme={theme} choosing={showThemes} onChoosing={() => setChoosingTheme(true)} onChoose={chooseTheme}
            toData={(product) => toPreview(category!, fields, product)} submitting={submitting} error={submitError} onCreate={create}
          />
        )}
      </main>
    </div>
  );
}
