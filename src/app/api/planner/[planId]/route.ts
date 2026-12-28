import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { denyUnlessOwner, fail } from '@/lib/guests';
import { toPlanColumns } from '@/lib/plan';

type Context = { params: Promise<{ planId: string }> };

async function authorize({ params }: Context) {
  const { planId } = await params;
  const { data, error } = await getAdminClient()
    .from('INVITATION_PLAN')
    .select('INVITATION_ID')
    .eq('PLAN_ID', planId)
    .maybeSingle();
  if (error || !data) return { planId, denied: fail('Catatan tidak ditemukan', 404) };
  return { planId, denied: await denyUnlessOwner(data.INVITATION_ID) };
}

export async function PATCH(req: NextRequest, context: Context) {
  const { planId, denied } = await authorize(context);
  if (denied) return denied;

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail('Isian tidak valid', 400);
  const columns: Record<string, unknown> = toPlanColumns(body);
  if ('done' in body) columns.DONE_AT = body.done ? new Date().toISOString() : null;
  if ('TITLE' in columns && !columns.TITLE) return fail('Judulnya belum diisi', 400);
  if (Object.keys(columns).length === 0) return fail('Tidak ada yang diubah', 400);

  const { error } = await getAdminClient().from('INVITATION_PLAN').update(columns).eq('PLAN_ID', planId);
  if (error) {
    console.error('Error updating plan:', error);
    return fail('Perubahan gagal disimpan', 500);
  }
  return NextResponse.json({ success: true });
}

export async function DELETE(_req: NextRequest, context: Context) {
  const { planId, denied } = await authorize(context);
  if (denied) return denied;
  const { error } = await getAdminClient().from('INVITATION_PLAN').delete().eq('PLAN_ID', planId);
  if (error) return fail('Catatan gagal dihapus', 500);
  return NextResponse.json({ success: true });
}
