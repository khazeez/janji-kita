import { notFound } from 'next/navigation';
import { getDataInvitationUserById } from '@/models';
import InvitationCustomer from '@/components/layout/dashboard-ui/InvitationCustomer';

interface PageProps {
  params: Promise<{ invitationId: string }>;
  searchParams: Promise<{ baru?: string }>;
}

export default async function InvitationEditorPage({ params, searchParams }: PageProps) {
  const [{ invitationId }, { baru }] = await Promise.all([params, searchParams]);
  const data = await getDataInvitationUserById(invitationId);
  if (!data) notFound();
  return <InvitationCustomer data={data} isNew={baru === '1'} />;
}
