import { NextRequest, NextResponse } from 'next/server';
import { loadSessions, saveSessions } from '@/lib/sessionStore';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const sessions = loadSessions();
  const session = sessions[id];
  if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });

  const { kind, item } = await req.json();
  const artifacts = session.artifacts as Record<string, unknown>;
  if (!kind || !item || !Array.isArray(artifacts[kind])) {
    return NextResponse.json({ error: 'Valid artifact kind and item required' }, { status: 400 });
  }

  const list = artifacts[kind] as Array<Record<string, unknown>>;
  const idx = item.id ? list.findIndex((x) => x.id === item.id) : -1;
  const versionEntry = {
    version: item.version || 'v0.2',
    status: item.status || 'In Review',
    author: session.profile.name || 'You',
    changeSummary: item.changeSummary || 'Updated via Workbench',
    timestamp: new Date().toISOString()
  };

  if (idx >= 0) {
    const prevHistory = Array.isArray(list[idx].versionHistory)
      ? (list[idx].versionHistory as Array<Record<string, unknown>>)
      : [];
    list[idx] = {
      ...list[idx],
      ...item,
      versionHistory: [...prevHistory, versionEntry]
    };
  } else {
    list.push({
      ...item,
      versionHistory: [versionEntry]
    });
  }

  saveSessions(sessions);
  return NextResponse.json({ session });
}
