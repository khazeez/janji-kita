import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { transformKeys } from '@/lib/utils';
import { denyUnlessOwner, fail } from '@/lib/guests';
import { toPlanColumns } from '@/lib/plan';

export async function GET(req: NextRequest) {
  const invitationId = req.nextUrl.searchParams.get('invitationId');
  const denied = await denyUnlessOwner(invitationId);
  if (denied) return denied;

  const { data, error } = await getAdminClient()
    .from('INVITATION_PLAN')
    .select('*')
    .eq('INVITATION_ID', invitationId)
    .order('CREATED_AT')
    .order('PLAN_ID');
  if (error) {
    console.error('Error fetching plan:', error);
    return fail('Planner gagal dimuat', 500);
  }
  return NextResponse.json({ data: transformKeys(data) });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const denied = await denyUnlessOwner(body?.invitationId);
  if (denied) return denied;

  if (!['TASK', 'VENDOR', 'BUDGET', 'LIMIT', 'RUNDOWN'].includes(body.kind)) return fail('Jenis catatan tidak valid', 400);
  if (!Array.isArray(body.items) || body.items.length > 100) return fail('Daftar catatan tidak valid', 400);

  const now = Date.now();
  const empty = { title: '', note: null, category: null, phone: null, dueDate: null, startTime: null, amount: 0, paid: 0 };
  const rows = body.items
    .map((item: Record<string, unknown> | null, i: number) => ({
      INVITATION_ID: body.invitationId,
      KIND: body.kind,
      ...toPlanColumns({ ...empty, ...item }),
      CREATED_AT: new Date(now + i).toISOString(), // berselang supaya urutannya tetap
    }))
    .filter((row: { TITLE?: unknown }) => row.TITLE);
  if (rows.length === 0) return fail('Judulnya belum diisi', 400);

  const { error } = await getAdminClient().from('INVITATION_PLAN').insert(rows);
  if (error) {
    console.error('Error inserting plan:', error);
    return fail('Catatan gagal disimpan', 500);
  }
  return NextResponse.json({ count: rows.length }, { status: 201 });
}
