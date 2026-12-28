import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { NEXT_COOKIE, safeNext } from '@/lib/safeNext';
import { getProfileByUserId, createProfile } from '@/models/profiles';

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');
  const error = requestUrl.searchParams.get('error');
  const origin = requestUrl.origin;

  if (error) {
    return NextResponse.redirect(`${origin}/sign-in?error=${encodeURIComponent(error)}`);
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/sign-in?error=no_code`);
  }

  try {
    const supabase = await createClient();
    const { data, error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(code);

    if (exchangeError) {
      return NextResponse.redirect(`${origin}/sign-in?error=exchange_failed`);
    }

    if (!data.session) {
      return NextResponse.redirect(`${origin}/sign-in?error=no_session`);
    }

    const user = data.session.user;

    // Daftar dan masuk memakai tombol yang sama, jadi profil dibuat kalau belum ada
    if (!(await getProfileByUserId(user.id))) {
      const fullName =
        user.user_metadata?.full_name ||
        user.user_metadata?.name ||
        user.email?.split('@')[0] ||
        'User';
      await createProfile(user.id, user.email || '', fullName);
    }

    const next = safeNext((await cookies()).get(NEXT_COOKIE)?.value);
    const response = NextResponse.redirect(`${origin}${next}`);
    response.cookies.delete(NEXT_COOKIE);
    response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    return response;
  } catch (err) {
    return NextResponse.redirect(`${origin}/sign-in?error=unexpected`);
  }
}
