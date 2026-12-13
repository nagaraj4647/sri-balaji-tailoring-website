import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_COOKIE, adminPasscode, isAdminRequest, sessionToken } from '@/lib/site';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ action: string }> };

/**
 * GET  /api/admin/session -> is this browser signed in?
 * POST /api/admin/login   -> check the passcode and start a session
 * POST /api/admin/logout  -> end the session
 */
export async function GET(_req: NextRequest, ctx: Ctx) {
  const { action } = await ctx.params;

  if (action !== 'session') {
    return NextResponse.json({ error: 'Unknown action.' }, { status: 404 });
  }

  return NextResponse.json(
    { authenticated: await isAdminRequest() },
    { headers: { 'Cache-Control': 'no-store' } }
  );
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const { action } = await ctx.params;

  if (action === 'logout') {
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 });
    return res;
  }

  if (action !== 'login') {
    return NextResponse.json({ error: 'Unknown action.' }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const passcode = String((body as { passcode?: string })?.passcode || '');

  if (!passcode) {
    return NextResponse.json({ error: 'Enter the admin passcode.' }, { status: 400 });
  }

  if (passcode !== adminPasscode()) {
    return NextResponse.json({ error: 'Invalid admin passcode.' }, { status: 401 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, sessionToken(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
