import { NextRequest, NextResponse } from 'next/server';
import { createUser, findUserByEmail, SESSION_COOKIE_NAME, signAuthToken } from '@/lib/authStore';
import { loadSessions } from '@/lib/sessionStore';
import { clearOtpEntry, getOtpEntry } from '@/lib/otpStore';

export async function POST(req: NextRequest) {
  const { identifier, code } = (await req.json()) as { identifier?: string; code?: string };
  const key = identifier?.trim().toLowerCase();
  if (!key || !code?.trim()) {
    return NextResponse.json({ error: 'Identifier and 6-digit OTP are required.' }, { status: 400 });
  }

  const entry = getOtpEntry(key);
  if (!entry || Date.now() > entry.expiresAt || entry.code !== code.trim()) {
    return NextResponse.json({ error: 'Invalid or expired OTP code.' }, { status: 401 });
  }
  clearOtpEntry(key);

  let user = findUserByEmail(key);
  let isNewUser = false;
  if (!user) {
    // Auto-create account on first OTP sign-up (progressive onboarding will collect Full Name if blank)
    user = createUser('', key, `OtpAuto!${Date.now()}aA1`);
    isNewUser = true;
  }

  const sessions = loadSessions();
  const existingSession = user.sessionId ? sessions[user.sessionId] || null : null;
  const refreshToken = signAuthToken(user.email);
  const accessToken = signAuthToken(`${user.email}:${Date.now()}`);

  const res = NextResponse.json({
    user,
    accessToken,
    isNewUser,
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
