import { NextRequest, NextResponse } from 'next/server';
import { getOtpEntry, setOtpEntry } from '@/lib/otpStore';

export async function POST(req: NextRequest) {
  const { identifier } = (await req.json()) as { identifier?: string };
  const key = identifier?.trim().toLowerCase();
  if (!key) {
    return NextResponse.json({ error: 'Email or phone number is required.' }, { status: 400 });
  }

  const now = Date.now();
  const existing = getOtpEntry(key);
  if (existing && now - existing.lastSentAt < 30_000) {
    const retryAfter = Math.ceil((30_000 - (now - existing.lastSentAt)) / 1000);
    return NextResponse.json(
      { error: `Please wait ${retryAfter}s before requesting another OTP.`, retryAfter },
      { status: 429 }
    );
  }

  const code = String(Math.floor(100000 + Math.random() * 900000));
  setOtpEntry(key, { code, expiresAt: now + 10 * 60_000, lastSentAt: now });

  return NextResponse.json({
    sent: true,
    identifier: key,
    cooldownSeconds: 30,
    simulatedOtp: code
  });
}
