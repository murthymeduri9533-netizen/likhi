import { NextRequest, NextResponse } from 'next/server';
import { loadSessions, saveSessions } from '@/lib/sessionStore';
import { evaluateMilestoneCheckpoint } from '@/lib/simulationEngine';

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const sessions = loadSessions();
  const session = sessions[id];
  if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });

  const result = evaluateMilestoneCheckpoint(session);
  saveSessions(sessions);
  return NextResponse.json({ result, session });
}
