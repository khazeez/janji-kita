'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePayment } from '@/hooks/usePayment';
import { AllInvitationData } from '@/types/interface';
import { Pencil, Plus } from 'lucide-react';
import { activeTier } from '@/lib/packages';
import type { SharedInvitation } from '@/hooks/useData';
import CategoryPicker from '@/components/create/CategoryPicker';
import { invitationState } from '@/lib/invitationState';
import InvitationCard from './InvitationCard';
import PackageDialog from './PackageDialog';
import { rows, secondaryButton, tab as tabStyle, tabs } from './styles';

type Props = {
  data: AllInvitationData[];
  shared: SharedInvitation[];
};

function SharedInvitations({ items }: { items: SharedInvitation[] }) {
  if (items.length === 0) return null;
  return (
    <section className='space-y-4'>
      <h2 className='judul text-3xl leading-tight'>Dibagikan ke kamu</h2>
      <div className={rows}>
        {items.map((item) => (
          <article key={item.invitationId} className='flex items-center justify-between gap-4 py-3'>
            <div className='min-w-0'>
              <h3 className='break-words font-bold'>{item.title}</h3>
              <p className='text-sm text-gray-400'>Tema {item.themeName}</p>
            </div>
            <Link
              href={`/invitation/${item.invitationId}/preview`}
              className={`${secondaryButton} flex-shrink-0`}
            >
              <Pencil size={16} aria-hidden='true' /> Edit
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}

/** Pengguna yang belum punya undangan langsung memilih acaranya */
function FirstInvitation() {
  return (
    <div className='mx-auto max-w-3xl md:py-4'>
      <h1>Mau bikin acara apa?</h1>
      <p className='mb-6 mt-2 text-gray-300'>Pilih satu, lalu isi nama, tanggal, dan tempatnya. Fotonya bisa menyusul.</p>
      <CategoryPicker />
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
  const { payingId, pay } = usePayment();
  // Dibuka langsung dari tombol di halaman undangan yang belum aktif. Komponen ini baru dipasang setelah datanya dimuat di browser.
  const [choosingId, setChoosingId] = useState(() => new URLSearchParams(window.location.search).get('aktifkan'));
  const choosing = data.find((inv) => inv.invitationId === choosingId && activeTier(inv) !== 'platinum');
  const [tab, setTab] = useState<(typeof TABS)[number]['key']>('all');

  const count = (key: (typeof TABS)[number]['key']) =>
    key === 'all' ? data.length : data.filter((inv) => invitationState(inv) === key).length;
  const visible = tab === 'all' ? data : data.filter((inv) => invitationState(inv) === tab);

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
          className={secondaryButton}
        >
          <Plus size={18} aria-hidden='true' /> Buat
        </Link>
      </div>

      {data.length > 3 && (
        <div role='group' aria-label='Saring undangan' className={tabs}>
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              aria-pressed={tab === t.key}
              className={tabStyle(tab === t.key)}
            >
              {t.label} ({count(t.key)})
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <p className='py-16 text-center text-gray-400'>Tidak ada undangan dengan status ini.</p>
      ) : (
        <div className='grid grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-[repeat(auto-fill,minmax(18rem,1fr))]'>
          {visible.map((invitation) => (
            <InvitationCard
              key={invitation.invitationId}
              invitation={invitation}
              activating={payingId === invitation.invitationId}
              onActivate={() => setChoosingId(invitation.invitationId)}
            />
          ))}
        </div>
      )}
      <SharedInvitations items={shared} />
      {choosing && (
        <PackageDialog
          key={choosing.invitationId} invitation={choosing} isPaying={payingId === choosing.invitationId}
          onPay={(tier, amount) => pay(choosing.invitationId, tier, amount)} onClose={() => setChoosingId(null)}
        />
      )}
    </div>
  );
}
