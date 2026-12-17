import { NextRequest, NextResponse } from 'next/server';
import { linkUserSession } from '@/lib/authStore';
import { loadSessions, saveSessions } from '@/lib/sessionStore';
import { createInitialSession } from '@/lib/simulationEngine';
import type { RoleFocus, UserProfile } from '@/types/likhi';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { profile, domain, roleFocus } = body as {
      profile?: UserProfile;
      domain?: string;
      roleFocus?: RoleFocus;
    };

    const missing: string[] = [];
    if (!profile?.name?.trim()) missing.push('Profile Name');
    if (!profile?.targetSkills?.length) missing.push('Target Skill Set');
    if (!profile?.experienceLevel) missing.push('Experience Level');
    if (profile?.experienceLevel === 'Interview-Focused' && !profile.interviewScale) {
      missing.push('Interview Scale (Fresher or 3+ Years)');
    }
    if (!domain?.trim()) missing.push('Domain');
    if (!roleFocus || !['BA', 'PM', 'BOTH'].includes(roleFocus)) missing.push('Primary Role Focus');

    if (missing.length > 0) {
      return NextResponse.json(
        { error: `Strict Onboarding Gate: Please provide ${missing.join(', ')}.` },
        { status: 400 }
      );
    }

    const sessions = loadSessions();
    const session = createInitialSession({
      profile: profile!,
      domain: domain!.trim(),
      roleFocus: roleFocus!
    });
    sessions[session.id] = session;
    saveSessions(sessions);
    if (profile?.email) {
      linkUserSession(profile.email, session.id);
    }

    return NextResponse.json(session, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to create session';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
