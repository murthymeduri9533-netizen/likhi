import { NextRequest, NextResponse } from 'next/server';
import { getGmailConnection, revokeGmailConnection } from '@/lib/gmailVault';

interface GmailHeader {
  name?: string;
  value?: string;
}

interface GmailPart {
  mimeType?: string;
  body?: { data?: string };
  parts?: GmailPart[];
}

function decodeBase64Url(data?: string): string {
  if (!data) return '';
  try {
    const normalized = data.replace(/-/g, '+').replace(/_/g, '/');
    return Buffer.from(normalized, 'base64').toString('utf8');
  } catch {
    return '';
  }
}

function extractBodyText(payload?: GmailPart): string {
  if (!payload) return '';
  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64Url(payload.body.data);
  }
  if (payload.parts?.length) {
    for (const part of payload.parts) {
      const found = extractBodyText(part);
      if (found) return found;
    }
  }
  if (payload.body?.data) {
    return decodeBase64Url(payload.body.data).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  return '';
}

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('sessionId') || '';
  const q = (req.nextUrl.searchParams.get('q') || '').trim();
  const conn = sessionId ? getGmailConnection(sessionId) : null;

  if (!conn) {
    return NextResponse.json({ connected: false, messages: [] });
  }

  try {
    const listUrl = new URL('https://gmail.googleapis.com/gmail/v1/users/me/messages');
    listUrl.searchParams.set('maxResults', '12');
    if (q) listUrl.searchParams.set('q', q);

    const listRes = await fetch(listUrl.toString(), {
      headers: { Authorization: `Bearer ${conn.accessToken}` },
      signal: AbortSignal.timeout(6000),
      cache: 'no-store'
    });

    if (listRes.status === 401) {
      revokeGmailConnection(sessionId);
      return NextResponse.json(
        { connected: false, error: 'Gmail token expired. Please reconnect.' },
        { status: 401 }
      );
    }

    if (!listRes.ok) {
      return NextResponse.json({ error: 'Failed to fetch Gmail messages.' }, { status: 502 });
    }

    const listData = (await listRes.json()) as {
      messages?: Array<{ id: string }>;
    };

    const ids = (listData.messages || []).slice(0, 12);
    const details = await Promise.all(
      ids.map(async ({ id }) => {
        const msgRes = await fetch(
          `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=full`,
          {
            headers: { Authorization: `Bearer ${conn.accessToken}` },
            signal: AbortSignal.timeout(5000),
            cache: 'no-store'
          }
        );
        if (!msgRes.ok) return null;
        const msg = (await msgRes.json()) as {
          id: string;
          snippet?: string;
          labelIds?: string[];
          payload?: GmailPart & { headers?: GmailHeader[] };
        };
        const headers = msg.payload?.headers || [];
        const getHeader = (name: string) =>
          headers.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value || '';

        const bodyText = extractBodyText(msg.payload) || msg.snippet || '';
        return {
          id: msg.id,
          from: getHeader('From') || 'Unknown Sender',
          to: getHeader('To') || conn.email,
          subject: getHeader('Subject') || '(No Subject)',
          date: getHeader('Date') || '',
          snippet: msg.snippet || '',
          body: bodyText,
          unread: (msg.labelIds || []).includes('UNREAD'),
          starred: (msg.labelIds || []).includes('STARRED')
        };
      })
    );

    return NextResponse.json({
      connected: true,
      email: conn.email,
      messages: details.filter(Boolean)
    });
  } catch {
    return NextResponse.json({ error: 'Timed out contacting Gmail API.' }, { status: 504 });
  }
}
