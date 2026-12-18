import { NextRequest, NextResponse } from 'next/server';
import { evaluatePasswordRules } from '@/lib/passwordRules';
import { loadSessions, saveSessions } from '@/lib/sessionStore';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      tempPassword?: string;
      newPassword?: string;
    };

    const sessions = loadSessions();
    const session = sessions[id];
    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    if (!session.vdiProvisioning) {
      const slug =
        session.profile.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '.')
          .replace(/^\.+|\.+$/g, '') || 'practitioner';
      session.vdiProvisioning = {
        deviceId: 'LIKHI-WIN11-VDI-4821',
        corporateEmail: `${slug}@likhi-client.sim`,
        tempPassword: body.tempPassword || 'Lkh#Tmp!4821',
        passwordConfigured: false,
        provisionedApps: [
          { id: 'gmail', name: 'Corporate Gmail / WorkMail', category: 'Email & SSO', status: 'Provisioned' },
          { id: 'live-meet', name: 'MS Teams / Live Meet (TTS)', category: 'Meetings', status: 'Provisioned' },
          { id: 'slack', name: 'Slack (#proj-delivery)', category: 'Team Chat', status: 'Provisioned' },
          { id: 'jira', name: 'Jira / Azure DevOps', category: 'Agile Backlog', status: 'Provisioned' },
          { id: 'confluence', name: 'Confluence / Use Cases & MoMs', category: 'Documentation', status: 'Provisioned' },
          { id: 'drawio', name: 'Lucidchart / Draw.io', category: 'BPMN / UML', status: 'Provisioned' },
          { id: 'sheets', name: 'Governance Sheets (RAID/RTM/UAT)', category: 'Controls', status: 'Provisioned' },
          { id: 'codelab', name: 'Dev / API Sandbox Instance', category: 'Code Simulator', status: 'Provisioned' }
        ]
      };
    }

    if (!body.tempPassword || body.tempPassword.trim() !== session.vdiProvisioning.tempPassword) {
      return NextResponse.json(
        { error: 'Temporary password does not match your IT provisioning notice.' },
        { status: 400 }
      );
    }

    const pwCheck = evaluatePasswordRules(body.newPassword || '');
    if (!pwCheck.valid) {
      return NextResponse.json(
        { error: 'New corporate password must satisfy all security rules.' },
        { status: 400 }
      );
    }

    session.vdiProvisioning = {
      ...session.vdiProvisioning,
      passwordConfigured: true,
      provisionedApps: session.vdiProvisioning.provisionedApps.map((app) => ({
        ...app,
        status: 'Active'
      }))
    };

    sessions[id] = session;
    saveSessions(sessions);

    return NextResponse.json({ session });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'VDI provisioning failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
