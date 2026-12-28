'use client';

import { useMemo } from 'react';
import ThemePreview from '@/components/invitation/ThemePreview';
import { demoInvitation } from '@/lib/demoInvitation';
import type { Product } from '@/types/interface';

/** Tema sungguhan dengan nama dari pengunjung, bukan gambar */
export default function LivePreview({ theme, names }: { theme: string; names: [string, string] }) {
  const [first, second] = names;
  const data = useMemo(() => {
    const demo = demoInvitation({ productName: theme } as Product, 'wedding');
    return {
      ...demo,
      invitationDataUser: {
        ...demo.invitationDataUser,
        groomNickName: first, groomFullName: first, brideNickName: second, brideFullName: second,
      },
    };
  }, [theme, first, second]);
  return <ThemePreview key={theme} data={data} startOpen={false} />;
}
