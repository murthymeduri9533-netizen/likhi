import { NextRequest, NextResponse } from 'next/server';
import { loadSessions, saveSessions } from '@/lib/sessionStore';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const sessions = loadSessions();
  const session = sessions[id];
  if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });

  const { softCapTokens, hardCapTokens } = (await req.json()) as {
    softCapTokens?: number;
    hardCapTokens?: number;
  };
  if (typeof softCapTokens === 'number' && softCapTokens > 0) {
    session.tokenUsage.softCapTokens = softCapTokens;
  }
  if (typeof hardCapTokens === 'number' && hardCapTokens > 0) {
    session.tokenUsage.hardCapTokens = hardCapTokens;
  }
  saveSessions(sessions);
  return NextResponse.json({ session });
}
