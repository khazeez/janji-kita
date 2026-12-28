export const NEXT_COOKIE = 'after_login';

/** Tujuan setelah login. Hanya halaman di situs ini, supaya link login tidak bisa mengarah ke situs lain. */
export function safeNext(value: string | null | undefined) {
  if (!value || !/^\/(?![/\\])/.test(value)) return '/dashboard';
  try {
    const url = new URL(value, 'http://internal');
    return url.host === 'internal' ? url.pathname + url.search : '/dashboard';
  } catch {
    return '/dashboard';
  }
}
