import type { Metadata } from 'next';
import CheckinStation from '@/components/guest/CheckinStation';

export const metadata: Metadata = {
  title: 'Check-in Tamu - JanjiKita',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

export default async function CheckinPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <CheckinStation token={token} />;
}
