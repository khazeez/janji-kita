import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getAdminClient } from '@/lib/supabase/admin';
import { denyUnlessOwner, fail, toText } from '@/lib/guests';

type Context = { params: Promise<{ invitationId: string }> };
const MAX = 5;

const table = () => getAdminClient().from('INVITATION_COLLABORATOR');
const readEmail = async (req: NextRequest) =>
  toText((await req.json().catch(() => null))?.email, 200).toLowerCase();

/** Hanya pemilik yang bisa melihat dan mengatur siapa saja yang boleh mengedit */
export async function GET(_req: NextRequest, { params }: Context) {
  const { invitationId } = await params;
  const denied = await denyUnlessOwner(invitationId);
  if (denied) return denied;
  const { data, error } = await table().select('EMAIL').eq('INVITATION_ID', invitationId).order('CREATED_AT');
  if (error) {
    console.error('Error loading collaborators:', error);
    return fail('Daftar editor gagal dimuat.', 500);
  }
  return NextResponse.json({ data: data.map((row) => row.EMAIL) });
}

export async function POST(req: NextRequest, { params }: Context) {
  const { invitationId } = await params;
  const denied = await denyUnlessOwner(invitationId);
  if (denied) return denied;

  const email = await readEmail(req);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Alamat email belum benar.', 400);
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (user?.email?.toLowerCase() === email) return fail('Itu email Anda sendiri.', 400);

  const current = await table().select('EMAIL').eq('INVITATION_ID', invitationId);
  if (!current.error && current.data.length >= MAX) return fail(`Maksimal ${MAX} orang per undangan.`, 409);
  const { error } = await table().insert({ INVITATION_ID: invitationId, EMAIL: email });
  if (error?.code === '23505') return fail('Email ini sudah diundang.', 409);
  if (error) {
    console.error('Error adding collaborator:', error);
    return fail('Undangan mengedit gagal disimpan.', 500);
  }
  return NextResponse.json({ data: email });
}

export async function DELETE(req: NextRequest, { params }: Context) {
  const { invitationId } = await params;
  const denied = await denyUnlessOwner(invitationId);
  if (denied) return denied;
  const { error } = await table().delete().eq('INVITATION_ID', invitationId).eq('EMAIL', await readEmail(req));
  if (error) {
    console.error('Error removing collaborator:', error);
    return fail('Akses gagal dicabut.', 500);
  }
  return NextResponse.json({ success: true });
}
