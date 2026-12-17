import { NextRequest, NextResponse } from 'next/server';
import { authenticateUser, SESSION_COOKIE_NAME, signAuthToken } from '@/lib/authStore';
import { loadSessions } from '@/lib/sessionStore';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = (await req.json()) as {
      email?: string;
      password?: string;
    };
    if (!email?.trim() || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const user = authenticateUser(email, password);
    const sessions = loadSessions();
    const existingSession = user.sessionId ? sessions[user.sessionId] || null : null;

    const token = signAuthToken(user.email);
    const res = NextResponse.json({ user, session: existingSession });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7
    });
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Authentication failed';
    return NextResponse.json({ error: msg }, { status: 401 });
  }
}
