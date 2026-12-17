import { NextRequest, NextResponse } from 'next/server';
import { createUser, SESSION_COOKIE_NAME, signAuthToken } from '@/lib/authStore';
import { evaluatePasswordRules } from '@/lib/passwordRules';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };
    if (!name?.trim() || !email?.trim() || !password) {
      return NextResponse.json(
        { error: 'Please provide your full name, valid email, and password.' },
        { status: 400 }
      );
    }
    const pwCheck = evaluatePasswordRules(password);
    if (!pwCheck.valid) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character.' },
        { status: 400 }
      );
    }

    const user = createUser(name, email, password);
    const token = signAuthToken(user.email);
    const verificationCode = String(Math.floor(100000 + Math.random() * 900000));
    const res = NextResponse.json({ user, session: null, verificationCode }, { status: 201 });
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
