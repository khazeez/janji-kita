'use client';

import { useMemo } from 'react';
import { getMissing } from '@/lib/completeness';
import { bacaDokumen } from '@/lib/dokumen';
import { periksaDesain } from '@/lib/periksaDesain';
import type { AllInvitationData } from '@/types/interface';
import Terbit from '../studio/Terbit';

export default function TerbitDariDaftar({ data, onClose }: { data: AllInvitationData; onClose: () => void }) {
  const peringatan = useMemo(() => (data.invitationDocument?.draft ? periksaDesain(data, bacaDokumen(data.invitationDocument.draft)).map((t) => t.pesan) : getMissing(data).map((m) => `${m.label} belum diisi`)), [data]);
  return <Terbit data={data} tersimpan peringatan={peringatan} onTerbit={() => {}} onClose={onClose} />;
}
