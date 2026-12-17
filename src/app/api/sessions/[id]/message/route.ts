import { NextRequest, NextResponse } from 'next/server';
import { loadSessions, saveSessions } from '@/lib/sessionStore';
import { generateAgentRepliesWithTracking } from '@/lib/simulationEngine';
import type { ChannelId } from '@/types/likhi';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const sessions = loadSessions();
  const session = sessions[id];
  if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 });

  const { channel, text, markKtComplete } = (await req.json()) as {
    channel?: ChannelId;
    text?: string;
    markKtComplete?: boolean;
  };

  if (markKtComplete) {
    session.ktCompleted = true;
    saveSessions(sessions);
    return NextResponse.json({ session, replies: [] });
  }

  if (!text?.trim()) {
    return NextResponse.json({ error: 'Message text is required' }, { status: 400 });
  }

  const targetChannel: ChannelId = channel || 'live-meet';
  session.messages.push({
    id: `msg-${Date.now()}-u`,
    channel: targetChannel,
    speaker: `${session.profile.name} (${session.roleFocus})`,
    time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    text: text.trim(),
    isUser: true
  });

  const replies = await generateAgentRepliesWithTracking(session, targetChannel, text.trim());
  session.messages.push(...replies);
  saveSessions(sessions);

  return NextResponse.json({ session, replies });
}
