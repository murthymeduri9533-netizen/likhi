import { NextRequest, NextResponse } from 'next/server';
import { findUserByEmail, SESSION_COOKIE_NAME, signAuthToken, verifyAuthToken } from '@/lib/authStore';

export async function POST(req: NextRequest) {
  const token = req.cookies.get(SESSION_COOKIE_NAME)?.value;
  const email = verifyAuthToken(token);
  if (!email) {
    return NextResponse.json({ error: 'Refresh session expired' }, { status: 401 });
  }
  const user = findUserByEmail(email);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 401 });
  }
  const accessToken = signAuthToken(`${user.email}:${Date.now()}`);
  return NextResponse.json({ accessToken, user });
}
