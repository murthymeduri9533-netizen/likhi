import { NextRequest, NextResponse } from 'next/server';
import { createUser, SESSION_COOKIE_NAME, signAuthToken } from '@/lib/authStore';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };
    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      return NextResponse.json(
        { error: 'Please provide your full name, valid email, and a password (min 6 characters).' },
        { status: 400 }
      );
    }

    const user = createUser(name, email, password);
    const token = signAuthToken(user.email);
    const res = NextResponse.json({ user, session: null }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7
    });
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Signup failed';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
