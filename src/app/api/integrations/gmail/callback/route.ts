import { NextRequest, NextResponse } from 'next/server';
import { setGmailConnection } from '@/lib/gmailVault';

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get('code');
  const sessionId = req.nextUrl.searchParams.get('state') || '';
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const redirectUri =
    process.env.GOOGLE_GMAIL_REDIRECT_URI ||
    `${req.nextUrl.origin}/api/integrations/gmail/callback`;

  if (!code || !sessionId || !clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/?gmail=error', req.nextUrl.origin));
  }

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      })
    });

    if (!tokenRes.ok) {
      return NextResponse.redirect(new URL('/?gmail=error', req.nextUrl.origin));
    }

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenData.access_token) {
      return NextResponse.redirect(new URL('/?gmail=error', req.nextUrl.origin));
    }

    const profileRes = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/profile', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const profile = profileRes.ok
      ? ((await profileRes.json()) as { emailAddress?: string })
      : {};

    setGmailConnection(
      sessionId,
      tokenData.access_token,
      profile.emailAddress || 'Connected Gmail'
    );

    return NextResponse.redirect(new URL('/?gmail=connected', req.nextUrl.origin));
  } catch {
    return NextResponse.redirect(new URL('/?gmail=error', req.nextUrl.origin));
  }
}
