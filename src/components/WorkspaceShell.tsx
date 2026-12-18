'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import {
  Award,
  FileText,
  GitBranch,
  KanbanSquare,
  Laptop,
  LogOut,
  Mail,
  Maximize2,
  MessageSquare,
  Minimize2,
  Monitor,
  Send,
  ShieldCheck,
  Table2,
  Terminal,
  Video,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { css } from 'styled-system/css';
import { ttsAdapter } from '@/lib/ttsAdapter';
import { useLikhiStore } from '@/store/likhiStore';
import type { ChannelId, CheckpointResult, LikhiSession } from '@/types/likhi';
import { AiSecurityDrawer } from './AiSecurityDrawer';
import { LikhiCoinLogo } from './LikhiCoinLogo';
import { VdiProvisioningScreen } from './VdiProvisioningScreen';

type AppId =
  | 'gmail'
  | 'live-meet'
  | 'slack'
  | 'jira'
  | 'confluence'
  | 'drawio'
  | 'sheets'
  | 'codelab'
  | 'mentor';

interface WindowState {
  id: AppId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  x: number;
  y: number;
}

const DESKTOP_APPS: Array<{
  id: AppId;
  label: string;
  shortLabel: string;
  color: string;
  icon: typeof Mail;
  defaultPos: { x: number; y: number };
}> = [
  { id: 'gmail', label: 'Corporate Gmail', shortLabel: 'Gmail', color: '#EA4335', icon: Mail, defaultPos: { x: 110, y: 34 } },
  { id: 'live-meet', label: 'Teams / Live Meet', shortLabel: 'Live Meet', color: '#4F46E5', icon: Video, defaultPos: { x: 150, y: 54 } },
  { id: 'slack', label: 'Slack (#proj-delivery)', shortLabel: 'Slack', color: '#0F766E', icon: MessageSquare, defaultPos: { x: 185, y: 74 } },
  { id: 'jira', label: 'Jira / Azure DevOps', shortLabel: 'Jira Board', color: '#0052CC', icon: KanbanSquare, defaultPos: { x: 140, y: 44 } },
  { id: 'confluence', label: 'Confluence / Use Cases', shortLabel: 'Confluence', color: '#2684FF', icon: FileText, defaultPos: { x: 170, y: 64 } },
  { id: 'drawio', label: 'Draw.io (BPMN/UML)', shortLabel: 'Draw.io', color: '#D97706', icon: GitBranch, defaultPos: { x: 195, y: 84 } },
  { id: 'sheets', label: 'Governance Sheets', shortLabel: 'RAID & RTM', color: '#15803D', icon: Table2, defaultPos: { x: 160, y: 52 } },
  { id: 'codelab', label: 'Dev / API Sandbox', shortLabel: 'Code Lab', color: '#334155', icon: Terminal, defaultPos: { x: 205, y: 72 } },
  { id: 'mentor', label: 'Mentor & 80% Gate', shortLabel: '80% Gate', color: '#234176', icon: Award, defaultPos: { x: 220, y: 40 } }
];

export function WorkspaceShell() {
  const {
    session,
    ttsAutoSpeak,
    activeSpeakerId,
    setSession,
    setTtsAutoSpeak,
    setActiveSpeakerId
  } = useLikhiStore();

  const [windows, setWindows] = useState<Record<AppId, WindowState>>(() => {
    const initial = {} as Record<AppId, WindowState>;
    DESKTOP_APPS.forEach((app, idx) => {
      initial[app.id] = {
        id: app.id,
        title: app.label,
        isOpen: app.id === 'gmail' || app.id === 'live-meet',
        isMinimized: false,
        isMaximized: app.id === 'live-meet',
        zIndex: idx + 10,
        x: app.defaultPos.x,
        y: app.defaultPos.y
      };
    });
    return initial;
  });

  const [topZ, setTopZ] = useState(30);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [clockText, setClockText] = useState('');

  // App-specific local states
  const [channelDrafts, setChannelDrafts] = useState<Record<string, string>>({});
  const [slackChannel, setSlackChannel] = useState<'proj-delivery' | 'steering-committee'>('proj-delivery');
  const [mentorChannel, setMentorChannel] = useState<'mentor-coaching' | 'interview-panel'>('mentor-coaching');
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [sheetTab, setSheetTab] = useState<'raidLog' | 'rtm' | 'uatTrackers' | 'raciMatrix' | 'changeRequests'>('raidLog');
  const [docTab, setDocTab] = useState<'useCases' | 'moms'>('useCases');

  // Artifact creation form state
  const [artId, setArtId] = useState('');
  const [artVer, setArtVer] = useState('v0.2');
  const [artSummary, setArtSummary] = useState('');
  const [artDesc, setArtDesc] = useState('');

  // Code Lab state
  const [codeSnippet, setCodeSnippet] = useState(
    'async function submitRequest(payload) {\n  if (!payload.requiredField) throw new Error("400");\n  try { return await callCoreApi(payload); } catch { return queueRetry(payload, auditLogId); }\n}'
  );
  const [codeResult, setCodeResult] = useState<{
    passed: boolean;
    checks: Array<{ name: string; ok: boolean; detail: string }>;
    tracedTo: string;
  } | null>(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) +
          ' • ' +
          now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 30_000);
    return () => clearInterval(timer);
  }, []);

  const sendMessageMutation = useMutation({
    mutationFn: async (payload: { channel: ChannelId; text?: string }) => {
      if (!session) throw new Error('No session');
      const res = await fetch(`/api/sessions/${session.id}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to send');
      return data as { session: LikhiSession; replies: LikhiSession['messages'] };
    },
    onSuccess: (data, vars) => {
      setSession(data.session);
      setChannelDrafts((prev) => ({ ...prev, [vars.channel]: '' }));
      if (ttsAutoSpeak && data.replies?.length) {
        const meetReply = data.replies.find((r) => r.channel === 'live-meet') || data.replies[0];
        if (meetReply) {
          setActiveSpeakerId(meetReply.id);
          ttsAdapter.speak(meetReply.text, meetReply.personaId, () => setActiveSpeakerId(null));
        }
      }
    }
  });

  const checkpointMutation = useMutation({
    mutationFn: async () => {
      if (!session) throw new Error('No session');
      const res = await fetch(`/api/sessions/${session.id}/checkpoint`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Checkpoint failed');
      return data as { result: CheckpointResult; session: LikhiSession };
    },
    onSuccess: (data) => {
      setSession(data.session);
      openApp('mentor');
    }
  });

  const saveArtifactMutation = useMutation({
    mutationFn: async (kind: 'useCases' | 'userStories' | 'raidLog' | 'moms' | 'rtm' | 'uatTrackers' | 'changeRequests') => {
      if (!session) throw new Error('No session');
      let item: Record<string, unknown> = {
        id: artId.trim(),
        version: artVer.trim() || 'v0.2',
        status: 'In Review',
        changeSummary: artSummary.trim() || 'Updated via Virtual PC',
        title: artDesc.trim(),
        description: artDesc.trim(),
        narrative: artDesc.trim(),
        decisions: artDesc.trim()
      };
      if (kind === 'rtm') {
        item = {
          reqId: artId.trim(),
          brdRef: 'BRD-1.2',
          useCaseId: 'UC-001',
          storyId: 'US-001',
          priority: 'Must',
          testCaseId: artDesc.trim(),
          crRef: '—',
          status: 'Reviewed'
        };
      }
      const res = await fetch(`/api/sessions/${session.id}/artifacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, item })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save artifact');
      return data.session as LikhiSession;
    },
    onSuccess: (updated) => {
      setSession(updated);
      setArtId('');
      setArtSummary('');
      setArtDesc('');
    }
  });

  const codeMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/sessions/${session!.id}/code-practice`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: codeSnippet })
      });
      return res.json();
    },
    onSuccess: (data) => setCodeResult(data)
  });

  if (!session) return null;

  // Enforce IT Laptop & Corporate SSO Password provisioning before booting Windows Desktop
  if (!session.vdiProvisioning?.passwordConfigured) {
    return <VdiProvisioningScreen />;
  }

  const openApp = (id: AppId) => {
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setStartMenuOpen(false);
    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        isOpen: true,
        isMinimized: false,
        zIndex: nextZ
      }
    }));
  };

  const focusApp = (id: AppId) => {
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], zIndex: nextZ, isMinimized: false }
    }));
  };

  const toggleMinimize = (id: AppId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMinimized: !prev[id].isMinimized }
    }));
  };

  const toggleMaximize = (id: AppId) => {
    const nextZ = topZ + 1;
    setTopZ(nextZ);
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMaximized: !prev[id].isMaximized, zIndex: nextZ }
    }));
  };

  const closeApp = (id: AppId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isOpen: false, isMinimized: false }
    }));
  };

  const activeMilestone = session.milestones[session.currentMilestoneIndex];
  const latestCheckpoint = session.checkpointHistory[session.checkpointHistory.length - 1];
  const emails = session.messages.filter((m) => m.channel === 'email-inbox');
  const activeEmail = emails.find((e) => e.id === selectedEmailId) || emails[0];
  const liveMeetMsgs = session.messages.filter((m) => m.channel === 'live-meet');
  const slackMsgs = session.messages.filter((m) => m.channel === slackChannel);
  const mentorMsgs = session.messages.filter((m) => m.channel === mentorChannel);

  const renderChannelComposer = (channel: ChannelId, placeholder: string) => {
    const val = channelDrafts[channel] || '';
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!val.trim() || sendMessageMutation.isPending) return;
          sendMessageMutation.mutate({ channel, text: val.trim() });
        }}
        className={css({ display: 'flex', gap: '8px', pt: '10px', borderTop: '1px solid', borderColor: 'navy.border' })}
      >
        <input
          type="text"
          value={val}
          onChange={(e) => setChannelDrafts((prev) => ({ ...prev, [channel]: e.target.value }))}
          placeholder={placeholder}
          className={css({ flex: 1, bg: 'navy.canvas', color: 'ink.primary', border: '1px solid', borderColor: 'navy.border', borderRadius: 'md', px: '12px', py: '8px', fontSize: '13px', outline: 'none' })}
        />
        <button
          type="submit"
          disabled={sendMessageMutation.isPending || !val.trim()}
          className={css({ display: 'inline-flex', alignItems: 'center', gap: '6px', bg: 'navy.cta', color: '#FDFCFB', border: 'none', borderRadius: 'md', px: '16px', py: '8px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' })}
        >
          <Send size={13} />
          {sendMessageMutation.isPending ? 'Sending...' : 'Send'}
        </button>
      </form>
    );
  };

  const renderAppBody = (id: AppId) => {
    if (id === 'gmail') {
      return (
        <div className={css({ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '12px', height: '100%', minHeight: 0 })}>
          <div className={css({ borderRight: '1px solid', borderColor: 'navy.border', pr: '10px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' })}>
            <div className={css({ fontSize: '11px', fontWeight: 700, color: 'ink.muted', textTransform: 'uppercase', mb: '4px' })}>
              Inbox ({session.vdiProvisioning?.corporateEmail})
            </div>
            {emails.map((em) => {
              const selected = activeEmail?.id === em.id;
              return (
                <button
                  key={em.id}
                  type="button"
                  onClick={() => setSelectedEmailId(em.id)}
                  className={css({
                    textAlign: 'left',
                    p: '9px 10px',
                    borderRadius: 'md',
                    border: '1px solid',
                    borderColor: selected ? 'navy.cta' : 'navy.border',
                    bg: selected ? 'rgba(35, 65, 118, 0.1)' : 'navy.canvas',
                    cursor: 'pointer'
                  })}
                >
                  <div className={css({ fontSize: '12px', fontWeight: 700, color: 'ink.primary', truncate: true })}>{em.speaker}</div>
                  <div className={css({ fontSize: '11px', color: 'ink.muted', mt: '2px' })}>{em.time}</div>
                </button>
              );
            })}
          </div>
          <div className={css({ display: 'flex', flexDirection: 'column', minHeight: 0 })}>
            <div className={css({ flex: 1, overflowY: 'auto', p: '12px', bg: 'navy.canvas', borderRadius: 'md', border: '1px solid', borderColor: 'navy.border', mb: '10px' })}>
              {activeEmail ? (
                <>
                  <div className={css({ fontSize: '13px', fontWeight: 700, color: 'navy.cta', mb: '6px' })}>{activeEmail.speaker}</div>
                  <div className={css({ fontSize: '11.5px', color: 'ink.muted', mb: '10px' })}>To: {session.vdiProvisioning?.corporateEmail} • {activeEmail.time}</div>
                  <div className={css({ fontSize: '13px', color: 'ink.primary', whiteSpace: 'pre-wrap', lineHeight: 1.6 })}>{activeEmail.text}</div>
                </>
              ) : (
                <div className={css({ fontSize: '12.5px', color: 'ink.muted' })}>Select an email to read.</div>
              )}
            </div>
            {renderChannelComposer('email-inbox', 'Reply or send formal stakeholder email...')}
          </div>
        </div>
      );
    }

    if (id === 'live-meet') {
      return (
        <div className={css({ display: 'flex', flexDirection: 'column', height: '100%', gap: '10px', minHeight: 0 })}>
          {/* Meeting Controls & Participant Video Tiles */}
          <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', pb: '8px', borderBottom: '1px solid', borderColor: 'navy.border' })}>
            <div className={css({ fontSize: '12px', fontWeight: 700, color: 'navy.cta' })}>
              Live Meeting • {session.scenario.clientName} ({activeMilestone?.id})
            </div>
            <div className={css({ display: 'flex', alignItems: 'center', gap: '8px' })}>
              <label className={css({ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12px', cursor: 'pointer' })}>
                <input type="checkbox" checked={ttsAutoSpeak} onChange={(e) => setTtsAutoSpeak(e.target.checked)} />
                Auto-Speak
              </label>
              <button type="button" onClick={() => ttsAdapter.stop()} className={miniBtnStyle}>
                <VolumeX size={13} /> Stop Audio
              </button>
            </div>
          </div>

          <div className={css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' })}>
            {session.team.map((member) => {
              const speaking = liveMeetMsgs.some((m) => m.id === activeSpeakerId && m.personaId === member.id);
              return (
                <div
                  key={member.id}
                  className={css({
                    p: '8px 10px',
                    borderRadius: 'md',
                    bg: '#0D1127',
                    color: '#FDFCFB',
                    border: '2px solid',
                    borderColor: speaking ? '#38BDF8' : '#234176'
                  })}
                >
                  <div className={css({ fontSize: '12px', fontWeight: 700 })}>{member.name}</div>
                  <div className={css({ fontSize: '10.5px', color: '#CBD5E1' })}>{member.role}</div>
                </div>
              );
            })}
          </div>

          {/* Meeting Transcript */}
          <div className={css({ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', pr: '4px' })}>
            {liveMeetMsgs.map((msg) => (
              <div key={msg.id} className={css({ p: '10px 12px', borderRadius: 'md', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border' })}>
                <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '4px' })}>
                  <span className={css({ fontSize: '12px', fontWeight: 700, color: 'navy.cta' })}>{msg.speaker}</span>
                  <div className={css({ display: 'flex', alignItems: 'center', gap: '6px' })}>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSpeakerId(msg.id);
                        ttsAdapter.speak(msg.text, msg.personaId, () => setActiveSpeakerId(null));
                      }}
                      className={miniBtnStyle}
                    >
                      <Volume2 size={12} /> Speak
                    </button>
                    <span className={css({ fontSize: '11px', color: 'ink.muted' })}>{msg.time}</span>
                  </div>
                </div>
                <div className={css({ fontSize: '13px', color: 'ink.primary', whiteSpace: 'pre-wrap', lineHeight: 1.55 })}>{msg.text}</div>
              </div>
            ))}
          </div>

          {renderChannelComposer('live-meet', 'Speak in Live Meet (ask discovery questions, negotiate scope, propose MoSCoW)...')}
        </div>
      );
    }

    if (id === 'slack') {
      return (
        <div className={css({ display: 'flex', flexDirection: 'column', height: '100%', gap: '10px', minHeight: 0 })}>
          <div className={css({ display: 'flex', gap: '6px' })}>
            {(['proj-delivery', 'steering-committee'] as const).map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setSlackChannel(ch)}
                className={tabBtnStyle(slackChannel === ch)}
              >
                # {ch}
              </button>
            ))}
          </div>
          <div className={css({ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' })}>
            {slackMsgs.map((msg) => (
              <div key={msg.id} className={css({ p: '10px 12px', borderRadius: 'md', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border' })}>
                <div className={css({ fontSize: '12px', fontWeight: 700, color: 'navy.cta', mb: '3px' })}>{msg.speaker} • {msg.time}</div>
                <div className={css({ fontSize: '13px', color: 'ink.primary', whiteSpace: 'pre-wrap', lineHeight: 1.5 })}>{msg.text}</div>
              </div>
            ))}
          </div>
          {renderChannelComposer(slackChannel, `Message #${slackChannel}...`)}
        </div>
      );
    }

    if (id === 'jira') {
      const cols: Array<'To Do' | 'In Progress' | 'In Review' | 'Done'> = ['To Do', 'In Progress', 'In Review', 'Done'];
      return (
        <div className={css({ display: 'flex', flexDirection: 'column', gap: '12px', height: '100%', overflowY: 'auto' })}>
          <div className={css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '10px' })}>
            {cols.map((col) => (
              <div key={col} className={css({ p: '10px', borderRadius: 'md', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border' })}>
                <div className={css({ fontSize: '12px', fontWeight: 700, color: 'navy.cta', mb: '8px' })}>{col}</div>
                <div className={css({ display: 'flex', flexDirection: 'column', gap: '8px' })}>
                  {session.artifacts.userStories
                    .filter((s) => s.status === col)
                    .map((us) => (
                      <div key={us.id} className={css({ p: '9px', borderRadius: 'sm', bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border' })}>
                        <div className={css({ fontSize: '11.5px', fontWeight: 700, color: 'ink.primary' })}>{us.id} • {us.priority} ({us.points} pts)</div>
                        <div className={css({ fontSize: '12px', color: 'ink.secondary', mt: '4px' })}>{us.narrative}</div>
                        <div className={css({ fontSize: '10.5px', color: 'ink.muted', mt: '4px' })}>{us.traceId} • {us.version}</div>
                      </div>
                    ))}
                </div>
              </div>
            ))}
          </div>
          {renderArtifactForm('userStories', 'Story ID (e.g., US-002)', 'User Story narrative & Given/When/Then')}
        </div>
      );
    }

    if (id === 'confluence') {
      return (
        <div className={css({ display: 'flex', flexDirection: 'column', gap: '12px', height: '100%', overflowY: 'auto' })}>
          <div className={css({ display: 'flex', gap: '6px' })}>
            <button type="button" onClick={() => setDocTab('useCases')} className={tabBtnStyle(docTab === 'useCases')}>Real-Time Use Cases</button>
            <button type="button" onClick={() => setDocTab('moms')} className={tabBtnStyle(docTab === 'moms')}>Minutes of Meeting (MoMs)</button>
          </div>
          {docTab === 'useCases' ? (
            <div className={css({ display: 'flex', flexDirection: 'column', gap: '10px' })}>
              {session.artifacts.useCases.map((uc) => (
                <div key={uc.id} className={css({ p: '12px', borderRadius: 'md', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border' })}>
                  <div className={css({ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '13px' })}>
                    <span>{uc.id}: {uc.title}</span>
                    <span className={css({ color: 'navy.cta' })}>{uc.version} • {uc.status}</span>
                  </div>
                  <div className={css({ fontSize: '12px', color: 'ink.secondary', mt: '6px', whiteSpace: 'pre-wrap' })}>
                    <strong>Main Flow:</strong> {uc.mainFlow}{'\n'}
                    <strong>Exception Flow:</strong> {uc.exceptionFlow}
                  </div>
                </div>
              ))}
              {renderArtifactForm('useCases', 'Use Case ID (e.g., UC-002)', 'Actors, triggers, main/exception flows & NFRs')}
            </div>
          ) : (
            <div className={css({ display: 'flex', flexDirection: 'column', gap: '10px' })}>
              {session.artifacts.moms.map((mom) => (
                <div key={mom.id} className={css({ p: '12px', borderRadius: 'md', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border' })}>
                  <div className={css({ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '13px' })}>
                    <span>{mom.id}: {mom.title}</span>
                    <span className={css({ color: 'navy.cta' })}>{mom.version}</span>
                  </div>
                  <div className={css({ fontSize: '12px', color: 'ink.secondary', mt: '5px' })}><strong>Decisions:</strong> {mom.decisions}</div>
                  <div className={css({ fontSize: '12px', color: 'ink.secondary', mt: '3px' })}><strong>Actions:</strong> {mom.actions}</div>
                </div>
              ))}
              {renderArtifactForm('moms', 'MoM ID (e.g., MOM-002)', 'Decisions, action items, owners & due dates')}
            </div>
          )}
        </div>
      );
    }

    if (id === 'drawio') {
      return (
        <div className={css({ display: 'flex', flexDirection: 'column', gap: '10px', height: '100%', overflowY: 'auto' })}>
          <div className={css({ fontSize: '13px', fontWeight: 700, color: 'navy.cta' })}>{session.artifacts.processFlow.title}</div>
          <div className={css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' })}>
            {session.artifacts.processFlow.nodes.map((node) => (
              <div
                key={node.step}
                className={css({
                  p: '12px',
                  borderRadius: 'md',
                  bg: 'navy.canvas',
                  border: '2px solid',
                  borderColor: node.type === 'exception' ? '#D97706' : 'navy.cta'
                })}
              >
                <div className={css({ fontSize: '11px', fontWeight: 700, color: 'navy.cta', textTransform: 'uppercase' })}>
                  Step {node.step} • {node.lane}
                </div>
                <div className={css({ fontSize: '13px', fontWeight: 600, color: 'ink.primary', mt: '4px' })}>{node.label}</div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (id === 'sheets') {
      return (
        <div className={css({ display: 'flex', flexDirection: 'column', gap: '12px', height: '100%', overflowY: 'auto' })}>
          <div className={css({ display: 'flex', gap: '6px', flexWrap: 'wrap' })}>
            {([
              ['raidLog', 'RAID Log'],
              ['rtm', 'RTM'],
              ['uatTrackers', 'UAT Tracker'],
              ['raciMatrix', 'RACI'],
              ['changeRequests', 'Change Requests']
            ] as const).map(([k, lbl]) => (
              <button key={k} type="button" onClick={() => setSheetTab(k)} className={tabBtnStyle(sheetTab === k)}>
                {lbl}
              </button>
            ))}
          </div>
          {sheetTab === 'raidLog' && (
            <>
              {session.artifacts.raidLog.map((r) => (
                <div key={r.id} className={sheetRowStyle}>
                  <strong>{r.id} [{r.type}]</strong> — {r.description} <span className={css({ color: 'ink.muted' })}>({r.impact} Impact • Owner: {r.owner})</span>
                </div>
              ))}
              {renderArtifactForm('raidLog', 'RAID ID (e.g., R-02)', 'Risk / Issue / Dependency description & mitigation')}
            </>
          )}
          {sheetTab === 'rtm' && (
            <>
              {session.artifacts.rtm.map((r) => (
                <div key={r.reqId} className={sheetRowStyle}>
                  <strong>{r.reqId}</strong> → {r.useCaseId} → {r.storyId} → {r.testCaseId} ({r.status})
                </div>
              ))}
              {renderArtifactForm('rtm', 'REQ ID (e.g., REQ-002)', 'Linked Test Case ID')}
            </>
          )}
          {sheetTab === 'uatTrackers' && (
            <>
              {session.artifacts.uatTrackers.map((u) => (
                <div key={u.id} className={sheetRowStyle}>
                  <strong>{u.id} [{u.severity}]</strong> — {u.title} ({u.status} • {u.owner})
                </div>
              ))}
              {renderArtifactForm('uatTrackers', 'TC ID (e.g., TC-002)', 'UAT Test Case title & expected result')}
            </>
          )}
          {sheetTab === 'raciMatrix' &&
            session.artifacts.raciMatrix.map((row) => (
              <div key={row.deliverable} className={sheetRowStyle}>
                <strong>{row.deliverable}</strong> — R: {row.R} | A: {row.A} | C: {row.C} | I: {row.I}
              </div>
            ))}
          {sheetTab === 'changeRequests' && (
            <>
              {session.artifacts.changeRequests.length === 0 ? (
                <div className={css({ fontSize: '12.5px', color: 'ink.muted' })}>No Change Requests logged yet.</div>
              ) : (
                session.artifacts.changeRequests.map((cr) => (
                  <div key={cr.id} className={sheetRowStyle}>
                    <strong>{cr.id} ({cr.version})</strong> — {cr.description}
                  </div>
                ))
              )}
              {renderArtifactForm('changeRequests', 'CR ID (e.g., CR-001)', 'Scope, timeline & cost impact assessment')}
            </>
          )}
        </div>
      );
    }

    if (id === 'codelab') {
      return (
        <div className={css({ display: 'flex', flexDirection: 'column', gap: '10px', height: '100%', overflowY: 'auto' })}>
          <div className={css({ fontSize: '12.5px', fontWeight: 700, color: 'navy.cta' })}>
            Dev / API Sandbox Instance (Grounded in UC-001 &amp; US-001)
          </div>
          <textarea
            rows={8}
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            className={css({ width: '100%', bg: '#0D1127', color: '#E2E8F0', fontFamily: 'mono', fontSize: '12.5px', p: '12px', borderRadius: 'md', border: '1px solid', borderColor: 'navy.border' })}
          />
          <button
            type="button"
            disabled={codeMutation.isPending}
            onClick={() => codeMutation.mutate()}
            className={css({ alignSelf: 'flex-start', bg: 'navy.cta', color: '#FDFCFB', border: 'none', borderRadius: 'md', px: '16px', py: '8px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' })}
          >
            {codeMutation.isPending ? 'Running Checks...' : 'Run Requirement & Exception Tests'}
          </button>
          {codeResult && (
            <div className={css({ p: '10px 12px', borderRadius: 'md', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', fontSize: '12px' })}>
              <strong>{codeResult.passed ? 'All checks passed' : 'Gaps found'}</strong> — Traced to: {codeResult.tracedTo}
            </div>
          )}
        </div>
      );
    }

    // mentor & 80% gate
    return (
      <div className={css({ display: 'flex', flexDirection: 'column', height: '100%', gap: '10px', minHeight: 0 })}>
        <div className={css({ p: '12px', borderRadius: 'md', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' })}>
          <div>
            <div className={css({ fontSize: '11px', fontWeight: 700, color: 'navy.cta', textTransform: 'uppercase' })}>
              Active Milestone ({activeMilestone?.id}) • Pass Bar: 80%
            </div>
            <div className={css({ fontSize: '13.5px', fontWeight: 700, color: 'ink.primary' })}>{activeMilestone?.title}</div>
            <div className={css({ fontSize: '12px', color: 'ink.secondary', mt: '2px' })}>{activeMilestone?.objective}</div>
            {latestCheckpoint && (
              <div className={css({ fontSize: '12px', fontWeight: 700, mt: '4px', color: latestCheckpoint.passed ? '#15803D' : '#991B1B' })}>
                Latest Score: {latestCheckpoint.score}% ({latestCheckpoint.passed ? 'PASSED' : 'RETRY REQUIRED'})
              </div>
            )}
          </div>
          <div className={css({ display: 'flex', gap: '8px' })}>
            <button
              type="button"
              disabled={sendMessageMutation.isPending}
              onClick={() => sendMessageMutation.mutate({ channel: 'mentor-coaching', text: 'Give me a Socratic hint for the current milestone.' })}
              className={miniBtnStyle}
            >
              Socratic Hint
            </button>
            <button
              type="button"
              disabled={checkpointMutation.isPending}
              onClick={() => checkpointMutation.mutate()}
              className={css({ bg: 'navy.cta', color: '#FDFCFB', border: 'none', borderRadius: 'md', px: '14px', py: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' })}
            >
              {checkpointMutation.isPending ? 'Evaluating...' : 'Run 80% Checkpoint'}
            </button>
          </div>
        </div>

        <div className={css({ display: 'flex', gap: '6px' })}>
          <button type="button" onClick={() => setMentorChannel('mentor-coaching')} className={tabBtnStyle(mentorChannel === 'mentor-coaching')}>
            Senior BA Mentor / DM
          </button>
          <button type="button" onClick={() => setMentorChannel('interview-panel')} className={tabBtnStyle(mentorChannel === 'interview-panel')}>
            Interview Panel
          </button>
        </div>

        <div className={css({ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' })}>
          {mentorMsgs.map((msg) => (
            <div key={msg.id} className={css({ p: '10px 12px', borderRadius: 'md', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border' })}>
              <div className={css({ fontSize: '12px', fontWeight: 700, color: 'navy.cta', mb: '3px' })}>{msg.speaker} • {msg.time}</div>
              <div className={css({ fontSize: '13px', color: 'ink.primary', whiteSpace: 'pre-wrap', lineHeight: 1.55 })}>{msg.text}</div>
            </div>
          ))}
        </div>

        {renderChannelComposer(mentorChannel, 'Ask your mentor or respond to the Interview Panel...')}
      </div>
    );
  };

  function renderArtifactForm(
    kind: 'useCases' | 'userStories' | 'raidLog' | 'moms' | 'rtm' | 'uatTrackers' | 'changeRequests',
    idPlaceholder: string,
    descPlaceholder: string
  ) {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!artId.trim() || !artDesc.trim()) return;
          saveArtifactMutation.mutate(kind);
        }}
        className={css({ p: '10px', borderRadius: 'md', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', display: 'grid', gridTemplateColumns: '1fr 110px', gap: '8px' })}
      >
        <input value={artId} onChange={(e) => setArtId(e.target.value)} placeholder={idPlaceholder} className={inputSmallStyle} />
        <input value={artVer} onChange={(e) => setArtVer(e.target.value)} placeholder="v0.2" className={inputSmallStyle} />
        <input value={artSummary} onChange={(e) => setArtSummary(e.target.value)} placeholder="Change summary" className={css({ ...inputSmallRaw, gridColumn: '1 / -1' })} />
        <textarea rows={2} value={artDesc} onChange={(e) => setArtDesc(e.target.value)} placeholder={descPlaceholder} className={css({ ...inputSmallRaw, gridColumn: '1 / -1' })} />
        <button
          type="submit"
          disabled={saveArtifactMutation.isPending}
          className={css({ gridColumn: '1 / -1', bg: 'navy.cta', color: '#FDFCFB', border: 'none', borderRadius: 'md', py: '8px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' })}
        >
          {saveArtifactMutation.isPending ? 'Saving...' : 'Save Versioned Artifact'}
        </button>
      </form>
    );
  }

  return (
    <div className={desktopWrapStyle}>
      {/* Desktop Wallpaper Watermark */}
      <div className={css({ position: 'absolute', right: '28px', bottom: '68px', textAlign: 'right', pointerEvents: 'none', opacity: 0.42, color: '#E2E8F0' })}>
        <div className={css({ fontSize: '12px', fontWeight: 700, letterSpacing: '0.08em' })}>
          {session.vdiProvisioning.deviceId} • WINDOWS 11 CORPORATE VDI
        </div>
        <div className={css({ fontSize: '11px', mt: '2px' })}>
          {session.scenario.clientName} • {session.roleFocus} ({session.profile.experienceLevel})
        </div>
      </div>

      {/* Desktop Shortcut Icons */}
      <div className={desktopIconsGridStyle}>
        {DESKTOP_APPS.map((app) => {
          const Icon = app.icon;
          const isOpen = windows[app.id].isOpen;
          return (
            <button
              key={app.id}
              type="button"
              onClick={() => openApp(app.id)}
              className={desktopIconBtnStyle}
            >
              <div
                className={css({
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#FFFFFF',
                  boxShadow: '0 6px 16px rgba(0,0,0,0.35)',
                  border: isOpen ? '2px solid #93C5FD' : '1px solid rgba(255,255,255,0.2)'
                })}
                style={{ backgroundColor: app.color }}
              >
                <Icon size={21} />
              </div>
              <span className={css({ fontSize: '11px', fontWeight: 600, color: '#F8FAFC', textShadow: '0 1px 3px rgba(0,0,0,0.85)', textAlign: 'center', lineHeight: 1.2 })}>
                {app.shortLabel}
              </span>
            </button>
          );
        })}
      </div>

      {/* Open App Windows */}
      <AnimatePresence>
        {DESKTOP_APPS.map((app) => {
          const win = windows[app.id];
          if (!win.isOpen || win.isMinimized) return null;
          const Icon = app.icon;
          return (
            <motion.div
              key={app.id}
              drag={!win.isMaximized}
              dragMomentum={false}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.16 }}
              onMouseDown={() => focusApp(app.id)}
              style={{
                zIndex: win.zIndex,
                ...(win.isMaximized
                  ? { left: 108, top: 14, right: 14, bottom: 62 }
                  : { left: win.x, top: win.y, width: 'min(860px, calc(100vw - 130px))', height: 'min(580px, calc(100vh - 96px))' })
              }}
              className={windowFrameStyle}
            >
              {/* Window Title Bar */}
              <div
                onDoubleClick={() => toggleMaximize(app.id)}
                className={windowTitleBarStyle}
              >
                <div className={css({ display: 'flex', alignItems: 'center', gap: '8px' })}>
                  <span
                    className={css({ width: '20px', height: '20px', borderRadius: '5px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF' })}
                    style={{ backgroundColor: app.color }}
                  >
                    <Icon size={12} />
                  </span>
                  <span className={css({ fontSize: '12.5px', fontWeight: 700, color: 'ink.primary' })}>{win.title}</span>
                </div>
                <div className={css({ display: 'flex', alignItems: 'center', gap: '4px' })}>
                  <button type="button" onClick={() => toggleMinimize(app.id)} aria-label="Minimize" className={winCtrlBtnStyle}>
                    <Minimize2 size={13} />
                  </button>
                  <button type="button" onClick={() => toggleMaximize(app.id)} aria-label="Maximize" className={winCtrlBtnStyle}>
                    <Maximize2 size={13} />
                  </button>
                  <button type="button" onClick={() => closeApp(app.id)} aria-label="Close" className={winCtrlCloseBtnStyle}>
                    <X size={13} />
                  </button>
                </div>
              </div>

              {/* Window Content */}
              <div className={css({ flex: 1, p: '14px', overflow: 'hidden', bg: 'navy.surface', display: 'flex', flexDirection: 'column', minHeight: 0 })}>
                {renderAppBody(app.id)}
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Start Menu */}
      {startMenuOpen && (
        <div className={startMenuStyle}>
          <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: '10px', mb: '10px', borderBottom: '1px solid', borderColor: 'navy.border' })}>
            <div className={css({ display: 'flex', alignItems: 'center', gap: '8px' })}>
              <LikhiCoinLogo size="sm" />
              <div>
                <div className={css({ fontSize: '12.5px', fontWeight: 700, color: 'ink.primary' })}>{session.profile.name}</div>
                <div className={css({ fontSize: '11px', color: 'ink.muted' })}>{session.vdiProvisioning.corporateEmail}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSession(null)}
              className={css({ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11.5px', fontWeight: 700, color: '#991B1B', bg: 'rgba(239,68,68,0.1)', border: 'none', borderRadius: 'md', px: '10px', py: '6px', cursor: 'pointer' })}
            >
              <LogOut size={13} /> Sign Out
            </button>
          </div>
          <div className={css({ fontSize: '11px', fontWeight: 700, color: 'ink.muted', mb: '6px', textTransform: 'uppercase' })}>
            Provisioned Corporate Applications
          </div>
          <div className={css({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' })}>
            {DESKTOP_APPS.map((app) => {
              const Icon = app.icon;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => openApp(app.id)}
                  className={css({ display: 'flex', alignItems: 'center', gap: '8px', p: '7px 9px', borderRadius: 'md', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', cursor: 'pointer', textAlign: 'left' })}
                >
                  <span className={css({ width: '24px', height: '24px', borderRadius: '6px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff' })} style={{ backgroundColor: app.color }}>
                    <Icon size={13} />
                  </span>
                  <span className={css({ fontSize: '12px', fontWeight: 600, color: 'ink.primary' })}>{app.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Windows-Style Bottom Taskbar */}
      <div className={taskbarStyle}>
        <div className={css({ display: 'flex', alignItems: 'center', gap: '6px', overflowX: 'auto' })}>
          <button
            type="button"
            onClick={() => setStartMenuOpen((v) => !v)}
            className={css({ display: 'inline-flex', alignItems: 'center', gap: '6px', bg: startMenuOpen ? '#234176' : 'rgba(255,255,255,0.1)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.18)', borderRadius: '8px', px: '11px', py: '6px', fontSize: '12px', fontWeight: 700, cursor: 'pointer' })}
          >
            <Monitor size={14} /> Start
          </button>

          {DESKTOP_APPS.filter((a) => windows[a.id].isOpen).map((app) => {
            const Icon = app.icon;
            const win = windows[app.id];
            return (
              <button
                key={app.id}
                type="button"
                onClick={() => (win.isMinimized ? focusApp(app.id) : toggleMinimize(app.id))}
                className={css({
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  bg: !win.isMinimized ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.06)',
                  color: '#F8FAFC',
                  border: '1px solid rgba(255,255,255,0.14)',
                  borderBottom: !win.isMinimized ? '2px solid #60A5FA' : '1px solid rgba(255,255,255,0.14)',
                  borderRadius: '8px',
                  px: '10px',
                  py: '5px',
                  fontSize: '11.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                })}
              >
                <Icon size={13} />
                {app.shortLabel}
              </button>
            );
          })}
        </div>

        {/* System Tray */}
        <div className={css({ display: 'flex', alignItems: 'center', gap: '8px' })}>
          <button
            type="button"
            onClick={() => openApp('mentor')}
            className={css({ bg: '#234176', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px', px: '10px', py: '5px', fontSize: '11.5px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' })}
          >
            {activeMilestone?.id}: {latestCheckpoint ? `${latestCheckpoint.score}%` : '80% Gate'}
          </button>
          <button
            type="button"
            onClick={() => setAiDrawerOpen(true)}
            className={css({ display: 'inline-flex', alignItems: 'center', gap: '5px', bg: 'rgba(255,255,255,0.1)', color: '#F8FAFC', border: '1px solid rgba(255,255,255,0.16)', borderRadius: '8px', px: '9px', py: '5px', fontSize: '11.5px', cursor: 'pointer', whiteSpace: 'nowrap' })}
          >
            <ShieldCheck size={13} /> Tokens: {session.tokenUsage.totalTokens}
          </button>
          <div className={css({ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', color: '#CBD5E1', whiteSpace: 'nowrap' })}>
            <Laptop size={13} /> {clockText}
          </div>
        </div>
      </div>

      <AiSecurityDrawer open={aiDrawerOpen} onClose={() => setAiDrawerOpen(false)} />
    </div>
  );
}

const desktopWrapStyle = css({
  position: 'relative',
  width: '100vw',
  height: '100vh',
  overflow: 'hidden',
  background: 'radial-gradient(circle at 22% 18%, #234176 0%, #0F2052 46%, #0D1127 100%)',
  userSelect: 'none'
});

const desktopIconsGridStyle = css({
  position: 'absolute',
  top: '14px',
  left: '12px',
  bottom: '64px',
  width: '88px',
  display: 'flex',
  flexDirection: 'column',
  gap: '12px',
  overflowY: 'auto',
  zIndex: 5
});

const desktopIconBtnStyle = css({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: '5px',
  bg: 'transparent',
  border: 'none',
  p: '6px 4px',
  borderRadius: '10px',
  cursor: 'pointer',
  _hover: { bg: 'rgba(255, 255, 255, 0.1)' }
});

const windowFrameStyle = css({
  position: 'absolute',
  display: 'flex',
  flexDirection: 'column',
  borderRadius: '12px',
  overflow: 'hidden',
  border: '1px solid rgba(15, 32, 82, 0.45)',
  boxShadow: '0 22px 60px rgba(0, 0, 0, 0.48)',
  bg: 'navy.surface'
});

const windowTitleBarStyle = css({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  px: '12px',
  py: '8px',
  bg: 'navy.canvas',
  borderBottom: '1px solid',
  borderColor: 'navy.border',
  cursor: 'grab'
});

const winCtrlBtnStyle = css({
  width: '26px',
  height: '24px',
  borderRadius: '6px',
  border: 'none',
  bg: 'transparent',
  color: 'ink.secondary',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  _hover: { bg: 'rgba(15, 32, 82, 0.08)' }
});

const winCtrlCloseBtnStyle = css({
  width: '26px',
  height: '24px',
  borderRadius: '6px',
  border: 'none',
  bg: 'transparent',
  color: 'ink.secondary',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  _hover: { bg: '#DC2626', color: '#FFFFFF' }
});

const startMenuStyle = css({
  position: 'absolute',
  left: '12px',
  bottom: '58px',
  width: '430px',
  maxWidth: 'calc(100vw - 24px)',
  bg: 'navy.surface',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: '14px',
  p: '14px',
  boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
  zIndex: 999
});

const taskbarStyle = css({
  position: 'absolute',
  left: 0,
  right: 0,
  bottom: 0,
  height: '48px',
  px: '12px',
  bg: 'rgba(13, 17, 39, 0.92)',
  backdropFilter: 'blur(12px)',
  borderTop: '1px solid rgba(255,255,255,0.14)',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '10px',
  zIndex: 998
});

const miniBtnStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  fontSize: '11.5px',
  fontWeight: 600,
  px: '9px',
  py: '5px',
  borderRadius: 'md',
  border: '1px solid',
  borderColor: 'navy.border',
  bg: 'navy.canvas',
  color: 'ink.primary',
  cursor: 'pointer'
});

const tabBtnStyle = (active: boolean) =>
  css({
    fontSize: '12px',
    fontWeight: 600,
    px: '11px',
    py: '6px',
    borderRadius: 'md',
    border: '1px solid',
    borderColor: active ? 'navy.cta' : 'navy.border',
    bg: active ? 'navy.cta' : 'navy.canvas',
    color: active ? '#FDFCFB' : 'ink.secondary',
    cursor: 'pointer'
  });

const sheetRowStyle = css({
  p: '9px 11px',
  borderRadius: 'md',
  bg: 'navy.canvas',
  border: '1px solid',
  borderColor: 'navy.border',
  fontSize: '12.5px',
  color: 'ink.primary'
});

const inputSmallRaw = {
  bg: 'navy.surface',
  color: 'ink.primary',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'sm',
  px: '9px',
  py: '7px',
  fontSize: '12.5px',
  outline: 'none'
};

const inputSmallStyle = css(inputSmallRaw);
