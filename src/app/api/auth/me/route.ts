import { NextRequest, NextResponse } from 'next/server';
import { findUserByEmail, SESSION_COOKIE_NAME, verifyAuthToken } from '@/lib/authStore';
import { loadSessions } from '@/lib/sessionStore';

export async function GET(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const email = verifyAuthToken(token);
  if (!email) {
    return NextResponse.json({ user: null, session: null });
  }
  const user = findUserByEmail(email);
  if (!user) {
    return NextResponse.json({ user: null, session: null });
  }
  const sessions = loadSessions();
  const session = user.sessionId ? sessions[user.sessionId] || null : null;
  return NextResponse.json({ user, session });
}
