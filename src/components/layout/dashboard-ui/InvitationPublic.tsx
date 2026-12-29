'use client';

import GuestPass from '@/components/guest/GuestPass';
import { getTheme } from '@/theme/registry';
import { activeTier, PACKAGES } from '@/lib/packages';
import { AllInvitationData } from '@/types/interface';

interface Props {
  data: AllInvitationData;
}

export default function InvitationPublic({ data }: Props) {
  const { invitationStatus, product } = data;

  if (invitationStatus === 'draft') {
    return (
      <div className='min-h-screen bg-black flex items-center justify-center'>
        <h1 className='text-white text-2xl'>Undanganmu belum aktif</h1>
      </div>
    );
  }

  const tier = activeTier(data);
  if (!tier) {
    return (
      <div className='min-h-screen bg-black flex items-center justify-center'>
        <h1 className='text-white text-2xl'>Undanganmu sudah kadaluarsa</h1>
      </div>
    );
  }

  const Theme = getTheme(product.productName);
  if (!Theme) {
    return (
      <div className='min-h-screen bg-black flex items-center justify-center'>
        <h1 className='text-white text-2xl'>Tema undangan ini tidak ditemukan</h1>
      </div>
    );
  }
  return (
    <>
      <Theme data={data} />
      {PACKAGES[tier].hasCheckin && <GuestPass invitationId={data.invitationId} />}
    </>
  );
}
