import { NextRequest, NextResponse } from 'next/server';
import { runCodePracticeSimulation } from '@/lib/codeSimulator';
import { loadSessions, saveSessions } from '@/lib/sessionStore';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const sessions = loadSessions();
  const session = sessions[id];
  if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });

  const { code } = (await req.json()) as { code?: string };
  if (!code?.trim()) {
    return NextResponse.json({ error: 'Code snippet is required' }, { status: 400 });
  }

  const result = runCodePracticeSimulation(session, code);
  saveSessions(sessions);
  return NextResponse.json(result);
}
