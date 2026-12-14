import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Admin protection, in two layers:
 *
 * 1. Hidden entrance (ADMIN_ACCESS_KEY env var). Every /admin page answers "404 Not Found"
 *    unless this browser has first opened  /admin/<ADMIN_ACCESS_KEY>. That visit stores a
 *    30-day, http-only "gate" cookie and continues to the login page. Signed-in admins and
 *    password-reset links from Supabase emails also pass. If ADMIN_ACCESS_KEY is not set,
 *    the gate is off (so you can never lock yourself out by forgetting the variable).
 * 2. Supabase login: signed-out visitors are sent to /admin/login (unchanged).
 */
const GATE_COOKIE = 'sjfb_gate';
const GATE_DAYS = 30;

async function sha256Hex(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Compares two strings in constant time (no early exit that could leak the key). */
function safeEqual(a: string, b: string) {
  let diff = a.length ^ b.length;
  const len = Math.max(a.length, b.length);
  for (let i = 0; i < len; i++) diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return diff === 0;
}

/** Same 404 page and status as any page that doesn't exist. */
const notFound = (request: NextRequest) => NextResponse.rewrite(new URL('/404-not-found', request.url), { status: 404 });

export async function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const accessKey = process.env.ADMIN_ACCESS_KEY?.trim();
  const gateOn = !!accessKey && accessKey.length >= 16;
  const gateValue = gateOn ? await sha256Hex(`sjfb-admin-gate:${accessKey}`) : '';
  const secure = request.nextUrl.protocol === 'https:';
  const setGate = (res: NextResponse) => {
    res.cookies.set(GATE_COOKIE, gateValue, { httpOnly: true, secure, sameSite: 'lax', path: '/admin', maxAge: GATE_DAYS * 86400 });
    return res;
  };

  // The secret entrance: /admin/<key>
  if (gateOn) {
    const seg = path.replace(/^\/admin\/?/, '').split('/')[0];
    if (seg && path === `/admin/${seg}` && safeEqual(seg, accessKey)) {
      const login = request.nextUrl.clone();
      login.pathname = '/admin/login';
      login.search = '';
      return setGate(NextResponse.redirect(login));
    }
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return gateOn && !safeEqual(request.cookies.get(GATE_COOKIE)?.value ?? '', gateValue) ? notFound(request) : NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();

  if (gateOn) {
    const hasGate = safeEqual(request.cookies.get(GATE_COOKIE)?.value ?? '', gateValue);
    // Links in Supabase password-reset / invite emails carry a long one-time token.
    const sp = request.nextUrl.searchParams;
    const emailLink = (path === '/admin/auth/callback' || path === '/admin/reset') && ((sp.get('code') ?? '').length >= 20 || (sp.get('token_hash') ?? '').length >= 20);
    if (!hasGate && !user && !emailLink) return notFound(request);
    // A signed-in admin on a new device gets the gate cookie too.
    if (!hasGate && user) setGate(response);
  }

  const isPublicAdminPath = path.startsWith('/admin/login') || path.startsWith('/admin/forgot-password') || path.startsWith('/admin/reset') || path.startsWith('/admin/auth/');
  if (!user && !isPublicAdminPath) {
    const login = request.nextUrl.clone();
    login.pathname = '/admin/login';
    login.search = path !== '/admin' ? `?next=${encodeURIComponent(path)}` : '';
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = { matcher: ['/admin', '/admin/:path*'] };
