import { NextRequest, NextResponse } from 'next/server';
import { createUser, findUserByEmail, SESSION_COOKIE_NAME, signAuthToken } from '@/lib/authStore';
import { loadSessions } from '@/lib/sessionStore';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ provider: string }> }
) {
  const { provider } = await context.params;
  if (!['google', 'apple'].includes(provider)) {
    return NextResponse.json({ error: 'Unsupported OAuth provider' }, { status: 400 });
  }

  const { email, name, linkExisting } = (await req.json()) as {
    email?: string;
    name?: string;
    linkExisting?: boolean;
  };
  const key = (email || `demo.${provider}@likhi-sim.io`).trim().toLowerCase();

  let user = findUserByEmail(key);
  if (user && !linkExisting) {
    // Account-linking conflict handling (409) when OAuth email matches existing email/password account
    return NextResponse.json(
      {
        error: `An account with ${key} already exists. Confirm linking ${provider} to your existing account.`,
        conflict: true,
        provider
      },
      { status: 409 }
    );
  }

  if (!user) {
    user = createUser(name || '', key, `OAuth!${Date.now()}aA1`);
  }

  const sessions = loadSessions();
  const existingSession = user.sessionId ? sessions[user.sessionId] || null : null;
  const refreshToken = signAuthToken(user.email);
  const accessToken = signAuthToken(`${user.email}:${Date.now()}`);

  const res = NextResponse.json({
    user,
    accessToken,
    needsProfileName: !user.name,
    session: existingSession
  });
  res.cookies.set(SESSION_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7
  });
  return res;
}
