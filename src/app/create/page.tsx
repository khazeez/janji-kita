import { Suspense } from 'react';
import type { Metadata } from 'next';
import CreateInvitation from '@/components/create/CreateInvitation';

export const metadata: Metadata = { title: 'Buat undangan' };

export default function CreatePage() {
  return (
    <Suspense>
      <CreateInvitation />
    </Suspense>
  );
}
