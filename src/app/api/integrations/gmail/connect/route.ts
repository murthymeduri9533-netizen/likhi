import { NextRequest, NextResponse } from 'next/server';
import { revokeGmailConnection, setGmailConnection } from '@/lib/gmailVault';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { sessionId?: string; accessToken?: string };
    const sessionId = (body.sessionId || '').trim();
    const token = (body.accessToken || '').trim();

    if (!sessionId || !token) {
      return NextResponse.json(
        { error: 'Session ID and Google OAuth access token are required.' },
        { status: 400 }
      );
    }

    // Verify token over HTTPS against Google Gmail profile API
    const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/profile', {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(5000),
      cache: 'no-store'
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Google rejected the access token. Ensure gmail.readonly/gmail.send scopes are granted.' },
        { status: 401 }
      );
    }

    const profile = (await res.json()) as { emailAddress?: string };
    const email = profile.emailAddress || 'Connected Gmail Account';
    setGmailConnection(sessionId, token, email);

    return NextResponse.json({ connected: true, email });
  } catch {
    return NextResponse.json(
      { error: 'Could not verify Gmail access token over HTTPS.' },
      { status: 502 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('sessionId') || '';
  if (sessionId) revokeGmailConnection(sessionId);
  return NextResponse.json({ connected: false });
}
