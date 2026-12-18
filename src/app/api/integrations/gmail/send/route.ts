import { NextRequest, NextResponse } from 'next/server';
import { getGmailConnection } from '@/lib/gmailVault';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      sessionId?: string;
      to?: string;
      subject?: string;
      message?: string;
    };

    const sessionId = (body.sessionId || '').trim();
    const to = (body.to || '').trim();
    const subject = (body.subject || '').trim() || '(No Subject)';
    const message = (body.message || '').trim();

    if (!sessionId || !to || !message) {
      return NextResponse.json(
        { error: 'Recipient (To) and message body are required.' },
        { status: 400 }
      );
    }

    const conn = getGmailConnection(sessionId);
    if (!conn) {
      return NextResponse.json(
        { error: 'Real Gmail is not connected for this session.' },
        { status: 400 }
      );
    }

    const rfc2822 = [
      `From: ${conn.email}`,
      `To: ${to}`,
      `Subject: ${subject}`,
      'Content-Type: text/plain; charset="UTF-8"',
      '',
      message
    ].join('\r\n');

    const raw = Buffer.from(rfc2822, 'utf8')
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${conn.accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ raw }),
      signal: AbortSignal.timeout(6000)
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: 'Gmail API rejected sending this email. Check recipient address and gmail.send scope.' },
        { status: 502 }
      );
    }

    const sent = (await res.json()) as { id?: string };
    return NextResponse.json({ sent: true, id: sent.id || null });
  } catch {
    return NextResponse.json({ error: 'Failed to send email via Gmail API.' }, { status: 500 });
  }
}
