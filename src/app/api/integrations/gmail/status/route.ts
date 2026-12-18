import { NextRequest, NextResponse } from 'next/server';
import { getGmailConnection } from '@/lib/gmailVault';

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('sessionId') || '';
  const conn = sessionId ? getGmailConnection(sessionId) : null;
  const oauthConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );

  return NextResponse.json({
    connected: Boolean(conn),
    email: conn?.email || null,
    connectedAt: conn?.connectedAt || null,
    oauthConfigured
  });
}
