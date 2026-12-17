import { NextRequest, NextResponse } from 'next/server';
import { clearAiConfig, getPublicAiConfig, setAiConfig } from '@/lib/aiConnector';
import { redactSecrets } from '@/lib/security';

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('sessionId');
  if (!sessionId) {
    return NextResponse.json({ error: 'sessionId required' }, { status: 400 });
  }
  return NextResponse.json(getPublicAiConfig(sessionId));
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, mode, model, remoteEndpoint, localEndpoint, localOptIn, apiKey } = body;
    if (!sessionId) {
      return NextResponse.json({ error: 'sessionId required' }, { status: 400 });
    }
    const config = setAiConfig(sessionId, {
      mode,
      model,
      remoteEndpoint,
      localEndpoint,
      localOptIn,
      apiKey
    });
    return NextResponse.json(config);
  } catch (err) {
    const raw = err instanceof Error ? err.message : 'Failed to update AI configuration';
    return NextResponse.json({ error: redactSecrets(raw) }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('sessionId');
  if (!sessionId) {
    return NextResponse.json({ error: 'sessionId required' }, { status: 400 });
  }
  return NextResponse.json(clearAiConfig(sessionId));
}
