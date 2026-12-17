import { NextRequest, NextResponse } from 'next/server';
import { checkLocalHealth } from '@/lib/aiConnector';
import { redactSecrets } from '@/lib/security';

export async function POST(req: NextRequest) {
  try {
    const { localEndpoint, localOptIn } = (await req.json()) as {
      localEndpoint?: string;
      localOptIn?: boolean;
    };
    const result = await checkLocalHealth(
      localEndpoint || 'http://127.0.0.1:11434/v1/chat/completions',
      Boolean(localOptIn)
    );
    return NextResponse.json(result);
  } catch (err) {
    const raw = err instanceof Error ? err.message : 'Health check failed';
    return NextResponse.json({ reachable: false, models: [], message: redactSecrets(raw) }, { status: 400 });
  }
}
