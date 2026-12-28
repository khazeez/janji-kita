'use client';
import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import { loadSnap } from '@/lib/midtrans';
import { AllInvitationData } from '@/types/interface';
import {
  Sparkles,
  Heart,
  Palette,
  UserPlus,
  CreditCard,
  Send,
  Pencil,
  Plus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { SharedInvitation } from '@/hooks/useData';
import CategoryPicker from '@/components/create/CategoryPicker';
import InvitationCard, { getState } from './InvitationCard';

type Props = {
  data: AllInvitationData[];
  shared: SharedInvitation[];
};

function FloatingHearts({ count = 12 }: { count?: number }) {
  // Diacak sekali saja, supaya hati tidak melompat tiap ganti langkah
  const [hearts] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      id: i,
      left: Math.random() * 100,
      delay: Math.random() * 8,
      duration: 6 + Math.random() * 6,
      size: 12 + Math.random() * 16,
      opacity: 0.15 + Math.random() * 0.25,
    }))
  );
  return (
    <div className='absolute inset-0 overflow-hidden pointer-events-none' aria-hidden='true'>
      {hearts.map(h => (
        <div
          key={h.id}
          className='absolute bottom-0 opacity-0 animate-float-up'
          style={{
            left: `${h.left}%`,
            animationDelay: `${h.delay}s`,
            animationDuration: `${h.duration}s`,
          }}
        >
          <Heart size={h.size} color='#f472b6' strokeWidth={1.5} style={{ opacity: h.opacity }} />
        </div>
      ))}
    </div>
  );
}

function AnimeCharacter({ step }: { step: number }) {
  const happyEyes = 'M8 14.2q1.1-1.4 2.2 0M13.8 14.2q1.1-1.4 2.2 0';
  const expressions = [
    {
      // Pilih tema - antusias
      eyes: null,
      mouth: 'M10.4 16.6q1.6 1.8 3.2 0',
      accessory: <path d='M17.5 3.2v2.6M16.2 4.5h2.6' stroke='#facc15' strokeWidth='0.9' />,
    },
    {
      // Masukkan data - penasaran
      eyes: null,
      mouth: 'M11.3 17h1.4',
      accessory: <circle cx='17.6' cy='4.6' r='1.1' fill='#38bdf8' stroke='none' />,
    },
    {
      // Pembayaran - tenang
      eyes: happyEyes,
      mouth: 'M10.8 16.8q1.2 0.9 2.4 0',
      accessory: <path d='M16.4 4.6l1 1 1.9-2' stroke='#a78bfa' strokeWidth='0.9' />,
    },
    {
      // Bagikan - merayakan
      eyes: happyEyes,
      mouth: 'M10 16.4q2 2.6 4 0z',
      accessory: <path d='M9 5.6l0.4-2.8 1.6 1.4 1-1.9 1 1.9 1.6-1.4 0.4 2.8z' fill='#facc15' stroke='#facc15' strokeWidth='0.4' />,
    },
  ];
  const expr = expressions[step];
  return (
    <div className='relative inline-flex mb-1 animate-float' aria-hidden='true'>
      {/* Glow */}
      <div className='absolute inset-0 rounded-full bg-pink-500/20 blur-lg scale-125' />
      <div className='relative w-24 h-24 sm:w-28 sm:h-28'>
        <svg viewBox='0 0 24 24' className='w-full h-full' fill='none' strokeLinecap='round' strokeLinejoin='round'>
          {/* Rambut belakang */}
          <path d='M4.4 20.5V13a7.6 7.6 0 0 1 15.2 0v7.5z' fill='#4a2c2a' />
          {/* Wajah */}
          <circle cx='12' cy='14' r='6.2' fill='#fde8f0' />
          {/* Poni */}
          <path d='M5.8 13.4a6.2 6.2 0 0 1 12.4 0c-2-0.4-3.6-1.5-4.6-3.2-1.6 2-4.4 3.2-7.8 3.2z' fill='#4a2c2a' />
          {/* Mata */}
          {expr.eyes ? (
            <path d={expr.eyes} stroke='#3d2320' strokeWidth='0.8' />
          ) : (
            <>
              <ellipse cx='9.2' cy='14.3' rx='0.8' ry='1.05' fill='#3d2320' />
              <ellipse cx='14.8' cy='14.3' rx='0.8' ry='1.05' fill='#3d2320' />
              <circle cx='9.5' cy='13.9' r='0.28' fill='#fff' />
              <circle cx='15.1' cy='13.9' r='0.28' fill='#fff' />
            </>
          )}
          {/* Pipi */}
          <ellipse cx='7.9' cy='16.2' rx='1' ry='0.6' fill='#f472b6' opacity='0.5' />
          <ellipse cx='16.1' cy='16.2' rx='1' ry='0.6' fill='#f472b6' opacity='0.5' />
          {/* Mulut */}
          <path d={expr.mouth} stroke='#3d2320' strokeWidth='0.7' fill={step === 3 ? '#e11d48' : 'none'} />
          {expr.accessory}
        </svg>
      </div>
    </div>
  );
}

const tutorialMessages = [
  'Pilih jenis acara, lalu isi nama, tanggal, dan lokasinya. Cepat kok! ✨',
  'Pilih tema favoritmu. Contohnya sudah memakai nama acaramu 💖',
  'Aktivasi pakai Midtrans yang aman. Undangan kamu jadi official! 💳',
  'Bagikan link undangan ke semua orang! Siap-siap dapat banyak tamu 🎉',
];

function InteractiveTutorial() {
  const [step, setStep] = useState(0);

  const steps = [
    { icon: UserPlus, title: 'Isi Data Acara' },
    { icon: Palette, title: 'Pilih Tema' },
    { icon: CreditCard, title: 'Aktivasi & Pembayaran' },
    { icon: Send, title: 'Bagikan' },
  ];

  const current = steps[step];
  const Icon = current.icon;

  return (
    <div className='py-6 sm:py-10 px-2 sm:px-6 max-w-full sm:max-w-md mx-auto relative'>
      <div>
        {/* Floating hearts background */}
        <FloatingHearts count={14} />

        <style>{`
          @keyframes breathe {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.08); opacity: 0.8; }
          }
          .animate-breathe {
            animation: breathe 2s ease-in-out infinite;
          }
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-8px); }
          }
          .animate-float {
            animation: float 3s ease-in-out infinite;
          }
          @keyframes twinkle {
            0%, 100% { opacity: 0.3; transform: scale(0.8); }
            50% { opacity: 1; transform: scale(1.2); }
          }
          .animate-twinkle {
            animation: twinkle 2s ease-in-out infinite;
          }
          @keyframes float-up {
            0% { transform: translateY(20px); opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { transform: translateY(-600px); opacity: 0; }
          }
          .animate-float-up {
            animation: float-up linear infinite;
          }
          @keyframes pulse-btn {
            0%, 100% { box-shadow: 0 0 0 0 rgba(219, 39, 119, 0.6); transform: scale(1); }
            50% { box-shadow: 0 0 0 12px rgba(219, 39, 119, 0); transform: scale(1.05); }
          }
          .animate-pulse-btn {
            animation: pulse-btn 2s ease-in-out infinite;
          }
          @keyframes speech-in {
            0% { transform: scale(0.8); opacity: 0; }
            100% { transform: scale(1); opacity: 1; }
          }
          .animate-speech {
            animation: speech-in 0.3s ease-out;
          }
        `}</style>

        {/* Header */}
        <h2 className='text-center text-white font-bold text-xl sm:text-2xl mb-5'>
          Tutorial Bikin Undangan Kece 😉
        </h2>

        {/* Main Card */}
        <div className='relative bg-gray-800/60 border border-gray-700/50 rounded-2xl py-12 sm:py-16 px-8 sm:px-12 text-center overflow-hidden'>
          {/* Decorative top dots */}
          <div className='absolute top-4 left-4 flex gap-1.5'>
            {[0, 1, 2].map(i => (
              <div key={i} className='w-2 h-2 rounded-full bg-pink-500/40 animate-twinkle' style={{ animationDelay: `${i * 0.5}s` }} />
            ))}
          </div>

          {/* Character + speech bubble */}
          <div className='flex flex-col items-center gap-3 mb-5'>
            <AnimeCharacter step={step} />
            {/* Speech bubble */}
            <div key={step} className='relative animate-speech max-w-sm bg-gray-700/80 border border-gray-600/50 rounded-xl px-4 py-3 shadow-lg backdrop-blur-sm'>
              <p className='text-white text-sm leading-relaxed'>{tutorialMessages[step]}</p>
              {/* Arrow */}
              <div className='absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-gray-700 border-l border-t border-gray-600/50 rotate-45' />
            </div>
          </div>

          {/* Icon */}
          <div className='relative w-20 h-20 sm:w-24 sm:h-24 mx-auto mb-4'>
            <div className='absolute inset-0 rounded-full bg-pink-500/20 animate-breathe' />
            <div className='relative w-full h-full rounded-full bg-pink-500/10 border border-pink-500/30 flex items-center justify-center'>
              <Icon className='w-10 h-10 sm:w-11 sm:h-11 text-pink-400 animate-float' />
            </div>
          </div>

          {/* Step title */}
          <h3 className='text-white font-bold text-2xl sm:text-3xl mb-1'>{current.title}</h3>
          <p className='text-gray-500 text-xs sm:text-sm mb-4'>Langkah {step + 1} dari {steps.length}</p>

          {/* Progress bar */}
          <div className='relative w-full h-1.5 bg-gray-700/50 rounded-full overflow-hidden mb-5'>
            <div
              className='h-full bg-gradient-to-r from-pink-500 to-rose-400 rounded-full transition-all duration-500'
              style={{ width: `${((step + 1) / steps.length) * 100}%` }}
            />
          </div>

          {/* Bottom decorative dots */}
          <div className='absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1'>
            {[0, 1, 2].map(i => (
              <div key={i} className='w-1.5 h-1.5 rounded-full bg-pink-500/30 animate-twinkle' style={{ animationDelay: `${i * 0.3}s` }} />
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className='flex items-center justify-between mt-4 sm:mt-5 gap-2'>
          <button
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className='flex items-center gap-1 px-3 sm:px-4 py-2 text-xs sm:text-sm text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors rounded-lg hover:bg-gray-800'
          >
            <ChevronLeft size={14} className='sm:w-4 sm:h-4' />
            <span className='sm:hidden'>Sebelum</span>
            <span className='hidden sm:inline'>Sebelumnya</span>
          </button>

          <div className='flex gap-1.5 sm:gap-2'>
            {steps.map((_, i) => (
              <button
                key={i}
                onClick={() => setStep(i)}
                aria-label={`Langkah ${i + 1}: ${steps[i].title}`}
                aria-current={i === step ? 'step' : undefined}
                className={`transition-all duration-300 rounded-full ${
                  i === step
                    ? 'w-6 sm:w-8 h-1.5 sm:h-2 bg-pink-500'
                    : 'w-1.5 sm:w-2 h-1.5 sm:h-2 bg-gray-600 hover:bg-gray-500'
                }`}
              />
            ))}
          </div>

          {step < steps.length - 1 ? (
            <button
              onClick={() => setStep(Math.min(steps.length - 1, step + 1))}
              className={`flex items-center gap-1 px-3 sm:px-4 py-2 text-xs sm:text-sm text-white rounded-lg transition-colors ${
                step === 0 ? 'bg-pink-500 animate-pulse-btn' : 'bg-pink-600 hover:bg-pink-500'
              }`}
            >
              <span className='sm:hidden'>Lanjut</span>
              <span className='hidden sm:inline'>Selanjutnya</span>
              <ChevronRight size={14} className='sm:w-4 sm:h-4' />
            </button>
          ) : (
            <Link
              href='/create'
              className='flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-pink-600 hover:bg-pink-500 rounded-lg transition-colors'
            >
              <Sparkles size={14} className='sm:w-4 sm:h-4' />
              Buat undangan
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

function SharedInvitations({ items }: { items: SharedInvitation[] }) {
  if (items.length === 0) return null;
  return (
    <section className='space-y-4'>
      <h2 className='text-lg font-bold'>Dibagikan ke Anda</h2>
      <div className='grid gap-5 md:grid-cols-2 xl:grid-cols-3'>
        {items.map((item) => (
          <article key={item.invitationId} className='flex items-center justify-between gap-4 rounded-2xl border border-gray-700 bg-gray-800/60 p-5'>
            <div className='min-w-0'>
              <h3 className='break-words font-bold'>{item.title}</h3>
              <p className='text-sm text-gray-400'>Tema {item.themeName}</p>
            </div>
            <Link
              href={`/invitation/${item.invitationId}/preview`}
              className='flex min-h-11 flex-shrink-0 items-center gap-2 rounded-xl bg-gray-700 px-4 text-sm font-semibold hover:bg-gray-600'
            >
              <Pencil size={16} aria-hidden='true' /> Edit
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

/** Pengguna baru langsung mulai dari jenis acara; tutorial dibuka kalau diminta */
function FirstInvitation() {
  const [showTutorial, setShowTutorial] = useState(false);
  return (
    <div className='mx-auto max-w-3xl py-4 md:py-10'>
      <h1 className='text-2xl md:text-3xl font-bold'>Acara apa yang Anda buat?</h1>
      <p className='mt-2 mb-6 text-gray-300'>Isi nama, tanggal, dan lokasi. Undangannya langsung jadi.</p>
      <CategoryPicker />
      <button
        onClick={() => setShowTutorial(!showTutorial)}
        aria-expanded={showTutorial}
        className='mt-6 min-h-11 text-sm font-semibold text-pink-300 underline underline-offset-4'
      >
        {showTutorial ? 'Tutup cara kerja' : 'Cara kerja'}
      </button>
      {showTutorial && <InteractiveTutorial />}
    </div>
  );
}

const TABS = [
  { key: 'all', label: 'Semua' },
  { key: 'active', label: 'Aktif' },
  { key: 'draft', label: 'Belum aktif' },
  { key: 'expired', label: 'Kadaluarsa' },
] as const;

export default function InvitationComponents({ data, shared }: Props) {
  const [activatingId, setActivatingId] = useState<string | null>(null);
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('all');

  const count = (key: (typeof TABS)[number]['key']) =>
    key === 'all' ? data.length : data.filter((inv) => getState(inv) === key).length;
  const visible = tab === 'all' ? data : data.filter((inv) => getState(inv) === tab);

  const handleActivation = async (invitationId: string) => {
    setActivatingId(invitationId);
    try {
      const res = await fetch('/api/midtrans/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ invitationId }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Pembayaran gagal dibuka. Silakan coba lagi.');
      }

      const { snapToken } = await res.json();

      const snap = await loadSnap();
      snap.pay(snapToken, {
        onSuccess: async () => {
          await fetch('/api/midtrans/success', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ invitationId }),
          });
          window.location.reload();
        },
        onPending: () => {
          setActivatingId(null);
          toast.info('Menunggu pembayaran. Cek statusnya di menu Transaksi.');
        },
        onError: () => {
          setActivatingId(null);
          toast.error('Pembayaran gagal. Silakan coba lagi.');
        },
        onClose: () => setActivatingId(null),
      });
    } catch (error) {
      setActivatingId(null);
      toast.error(error instanceof Error ? error.message : 'Pembayaran gagal dibuka.');
    }
  };

  if (data.length === 0) {
    return (
      <>
        <SharedInvitations items={shared} />
        <FirstInvitation />
      </>
    );
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between gap-3'>
        <h1 className='text-xl lg:text-2xl font-bold'>Undangan saya</h1>
        <Link
          href='/create'
          className='flex items-center gap-2 min-h-11 px-4 rounded-xl border border-gray-600 hover:border-pink-500 text-sm font-semibold transition-colors'
        >
          <Plus size={16} /> Buat undangan
        </Link>
      </div>

      {data.length > 1 && (
        <div className='flex gap-2 overflow-x-auto scrollbar-hide'>
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              aria-pressed={tab === t.key}
              className={`min-h-11 px-4 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                tab === t.key ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              {t.label} ({count(t.key)})
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <p className='py-16 text-center text-gray-400'>Tidak ada undangan dengan status ini.</p>
      ) : (
        <div className='grid md:grid-cols-2 xl:grid-cols-3 gap-5'>
          {visible.map((invitation) => (
            <InvitationCard
              key={invitation.invitationId}
              invitation={invitation}
              activating={activatingId === invitation.invitationId}
              onActivate={() => handleActivation(invitation.invitationId)}
            />
          ))}
        </div>
      )}
      <SharedInvitations items={shared} />
    </div>
  );
}
