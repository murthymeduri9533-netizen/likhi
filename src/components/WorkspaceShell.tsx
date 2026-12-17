'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { PanelLeftClose, PanelLeftOpen, ShieldCheck, Volume2, VolumeX } from 'lucide-react';
import { css } from 'styled-system/css';
import { ttsAdapter } from '@/lib/ttsAdapter';
import { useLikhiStore } from '@/store/likhiStore';
import type { ChannelId, CheckpointResult, LikhiSession } from '@/types/likhi';
import { AiSecurityDrawer } from './AiSecurityDrawer';
import { ArtifactWorkbench } from './ArtifactWorkbench';

const CHANNELS: Array<{ id: ChannelId; label: string }> = [
  { id: 'kt-hub', label: 'KT & Alignment Hub' },
  { id: 'live-meet', label: '# live-meet (TTS)' },
  { id: 'proj-delivery', label: '# proj-delivery' },
  { id: 'email-inbox', label: 'Email Inbox' },
  { id: 'mom-decisions', label: 'MoM & Decisions' },
  { id: 'steering-committee', label: 'Steering Committee' },
  { id: 'mentor-coaching', label: 'Mentor & Checkpoint' },
  { id: 'interview-panel', label: 'Interview Panel' }
];

export function WorkspaceShell() {
  const {
    session,
    activeChannel,
    sidebarCollapsed,
    ttsAutoSpeak,
    activeSpeakerId,
    setSession,
    setActiveChannel,
    toggleSidebar,
    setTtsAutoSpeak,
    setActiveSpeakerId
  } = useLikhiStore();

  const [draft, setDraft] = useState('');
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);

  const sendMessageMutation = useMutation({
    mutationFn: async (payload: { channel: ChannelId; text?: string; markKtComplete?: boolean }) => {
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
    onSuccess: (data, variables) => {
      setSession(data.session);
      if (variables.markKtComplete) {
        setActiveChannel('live-meet');
        return;
      }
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
      setActiveChannel('mentor-coaching');
    }
  });

  if (!session) return null;

  const activeMilestone = session.milestones[session.currentMilestoneIndex];
  const latestCheckpoint = session.checkpointHistory[session.checkpointHistory.length - 1];
  const channelMsgs = session.messages.filter((m) => m.channel === activeChannel);

  return (
    <div className={shellStyle}>
      {/* Collapsible Left Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: sidebarCollapsed ? 0 : 270, opacity: sidebarCollapsed ? 0 : 1 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className={sidebarStyle}
      >
        <div className={css({ p: '14px 16px', borderBottom: '1px solid', borderColor: 'navy.border' })}>
          <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center' })}>
            <div
              className={css({
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                px: '10px',
                py: '5px',
                borderRadius: '999px',
                bg: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 255, 255, 0.95)',
                boxShadow: '0 6px 16px rgba(13, 17, 39, 0.12)'
              })}
            >
              <img src="/likhi-emblem.png" alt="LIKHI" className={css({ height: '24px', width: 'auto', objectFit: 'contain' })} />
              <img
                src="/likhi-wordmark.png"
                alt="LIKHI"
                style={{ filter: 'invert(1) hue-rotate(180deg) contrast(1.15)' }}
                className={css({ height: '24px', width: 'auto', objectFit: 'contain' })}
              />
            </div>
            <span className={css({ fontSize: '11px', fontWeight: 700, color: 'navy.highlight', border: '1px solid', borderColor: 'navy.border', px: '7px', py: '1px', borderRadius: 'sm' })}>
              {session.roleFocus}
            </span>
          </div>
          <div className={css({ fontSize: '13px', fontWeight: 700, mt: '8px', color: 'ink.primary' })}>
            {session.scenario.clientName}
          </div>
          <div className={css({ fontSize: '11px', color: 'ink.secondary', mt: '2px' })}>
            {session.scenario.deliveryModel}
          </div>
        </div>

        <div className={sectionStyle}>
          <div className={sectionTitleStyle}>Channels</div>
          <div className={css({ display: 'flex', flexDirection: 'column', gap: '3px' })}>
            {CHANNELS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveChannel(ch.id)}
                className={css({
                  textAlign: 'left',
                  fontSize: '12.5px',
                  px: '10px',
                  py: '7px',
                  borderRadius: 'sm',
                  border: '1px solid',
                  borderColor: activeChannel === ch.id ? 'navy.cta' : 'transparent',
                  bg: activeChannel === ch.id ? 'rgba(35, 65, 118, 0.12)' : 'transparent',
                  color: activeChannel === ch.id ? 'ink.primary' : 'ink.secondary',
                  cursor: 'pointer'
                })}
              >
                {ch.label}
              </button>
            ))}
          </div>
        </div>

        <div className={sectionStyle}>
          <div className={sectionTitleStyle}>80% Checkpoint Gate</div>
          <div className={css({ height: '7px', bg: 'navy.canvas', borderRadius: 'sm', overflow: 'hidden', border: '1px solid', borderColor: 'navy.border' })}>
            <div
              style={{
                width: `${latestCheckpoint?.score ?? 0}%`,
                height: '100%',
                background: latestCheckpoint?.passed ? '#22C55E' : '#F59E0B',
                transition: 'width 0.25s ease'
              }}
            />
          </div>
          <div className={css({ fontSize: '11px', color: 'ink.secondary', mt: '6px' })}>
            {latestCheckpoint
              ? `Latest: ${latestCheckpoint.score}% (${latestCheckpoint.passed ? 'PASSED' : 'Retry < 80%'})`
              : 'Not evaluated yet (80% required)'}
          </div>
        </div>

        <div className={sectionStyle}>
          <div className={sectionTitleStyle}>Assigned Stack (Auto)</div>
          {session.tooling.map((t) => (
            <div key={t.tool} className={css({ mb: '6px' })}>
              <div className={css({ fontSize: '12px', fontWeight: 600, color: 'ink.primary' })}>{t.tool}</div>
              <div className={css({ fontSize: '11px', color: 'ink.muted' })}>{t.purpose}</div>
            </div>
          ))}
        </div>

        <div className={sectionStyle}>
          <div className={sectionTitleStyle}>Team Roster</div>
          {session.team.map((m) => (
            <div key={m.id} className={css({ mb: '6px' })}>
              <div className={css({ fontSize: '12px', fontWeight: 600, color: 'navy.highlight' })}>{m.name}</div>
              <div className={css({ fontSize: '11px', color: 'ink.secondary' })}>{m.role}</div>
            </div>
          ))}
        </div>
      </motion.aside>

      {/* Main Feed */}
      <main className={css({ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', minWidth: 0 })}>
        <header className={stickyHeaderStyle}>
          <div className={css({ display: 'flex', alignItems: 'center', gap: '10px' })}>
            <button type="button" onClick={toggleSidebar} className={iconBtnStyle} title="Toggle Sidebar">
              {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
            </button>
            <div>
              <div className={css({ fontSize: '15px', fontWeight: 700, color: 'ink.primary' })}>
                {CHANNELS.find((c) => c.id === activeChannel)?.label}
              </div>
              <div className={css({ fontSize: '11.5px', color: 'navy.highlight' })}>
                {activeMilestone.id}: {activeMilestone.title} (Pass Bar: {activeMilestone.passBar}%)
              </div>
            </div>
          </div>

          <div className={css({ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' })}>
            <label className={css({ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px', color: 'ink.secondary', cursor: 'pointer' })}>
              <input
                type="checkbox"
                checked={ttsAutoSpeak}
                onChange={(e) => setTtsAutoSpeak(e.target.checked)}
              />
              Auto-Speak Meet
            </label>
            <button
              type="button"
              onClick={() => {
                ttsAdapter.stop();
                setActiveSpeakerId(null);
              }}
              className={secondaryBtnStyle}
            >
              <VolumeX size={13} /> Stop
            </button>
            <button
              type="button"
              onClick={() => setAiDrawerOpen(true)}
              className={secondaryBtnStyle}
            >
              <ShieldCheck size={13} /> Tokens: {session.tokenUsage?.totalTokens?.toLocaleString() ?? 0}
            </button>
            <button
              type="button"
              onClick={() => setActiveChannel('mentor-coaching')}
              className={secondaryBtnStyle}
            >
              Socratic Hint
            </button>
            <button
              type="button"
              disabled={checkpointMutation.isPending}
              onClick={() => checkpointMutation.mutate()}
              className={checkpointBtnStyle}
            >
              {checkpointMutation.isPending ? 'Evaluating...' : 'Run 80% Checkpoint'}
            </button>
            <button
              type="button"
              onClick={async () => {
                await fetch('/api/auth/logout', { method: 'POST' });
                setSession(null);
              }}
              className={secondaryBtnStyle}
            >
              Sign Out
            </button>
          </div>
        </header>

        <div className={css({ flex: 1, overflowY: 'auto', p: '16px 20px', display: 'flex', flexDirection: 'column', gap: '12px' })}>
          {activeChannel === 'kt-hub' && (
            <div className={css({ bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', borderRadius: 'md', p: '14px' })}>
              <div className={css({ fontSize: '14px', fontWeight: 700, color: 'navy.highlight', mb: '8px' })}>
                Onboarding, Project Alignment &amp; Knowledge Transfer (KT)
              </div>
              <div className={css({ fontSize: '12px', color: 'ink.secondary', mb: '8px' })}>
                <strong>Client:</strong> {session.scenario.clientName} ({session.scenario.region}) | <strong>Size:</strong> {session.scenario.size}
              </div>
              <div className={css({ fontSize: '12px', color: 'ink.primary', mb: '6px' })}>
                <strong>System Landscape:</strong>
                <ul className={css({ m: '4px 0 0 18px', p: 0 })}>
                  {session.scenario.ktBrief.systemLandscape.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className={css({ fontSize: '12px', color: 'ink.secondary', mb: '10px' })}>
                <strong>Simulated Assumptions:</strong> {session.scenario.ktBrief.simulatedAssumptions.join(' | ')}
              </div>
              {!session.ktCompleted ? (
                <button
                  type="button"
                  onClick={() => sendMessageMutation.mutate({ channel: 'kt-hub', markKtComplete: true })}
                  className={css({ bg: 'navy.cta', color: '#FDFCFB', border: 'none', borderRadius: 'sm', px: '12px', py: '8px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' })}
                >
                  Complete KT &amp; Join #live-meet Kick-Off
                </button>
              ) : (
                <span className={css({ fontSize: '12px', color: 'navy.highlight', fontWeight: 600 })}>
                  ✓ KT Completed — Aligned with Delivery Team
                </span>
              )}
            </div>
          )}

          {channelMsgs.map((m) => {
            const speaking = activeSpeakerId === m.id;
            return (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className={css({
                  bg: m.isUser ? 'rgba(35, 65, 118, 0.08)' : 'navy.surface',
                  border: '1px solid',
                  borderColor: speaking ? 'navy.cta' : m.isUser ? 'navy.cta' : 'navy.border',
                  borderRadius: 'md',
                  p: '12px 14px'
                })}
              >
                <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '6px' })}>
                  <span className={css({ fontSize: '12px', fontWeight: 700, color: m.isUser ? 'navy.highlight' : 'ink.primary', display: 'flex', alignItems: 'center', gap: '8px' })}>
                    {m.speaker}
                    {!m.isUser && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSpeakerId(m.id);
                          ttsAdapter.speak(m.text, m.personaId, () => setActiveSpeakerId(null));
                        }}
                        className={css({
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          fontSize: '11px',
                          px: '6px',
                          py: '2px',
                          borderRadius: 'sm',
                          bg: 'navy.canvas',
                          color: 'navy.highlight',
                          border: '1px solid',
                          borderColor: 'navy.border',
                          cursor: 'pointer'
                        })}
                      >
                        <Volume2 size={11} /> {speaking ? 'Speaking...' : 'Speak'}
                      </button>
                    )}
                  </span>
                  <span className={css({ fontSize: '11px', color: 'ink.muted' })}>{m.time}</span>
                </div>
                <div className={css({ fontSize: '13.5px', color: 'ink.primary', whiteSpace: 'pre-wrap', lineHeight: 1.55 })}>
                  {m.text}
                </div>
              </motion.div>
            );
          })}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            const text = draft;
            setDraft('');
            sendMessageMutation.mutate({ channel: activeChannel, text });
          }}
          className={css({ p: '12px 18px', bg: 'navy.surface', borderTop: '1px solid', borderColor: 'navy.border' })}
        >
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Respond in this channel (ask discovery questions, propose MoSCoW trade-offs, challenge assumptions)..."
            className={css({
              width: '100%',
              bg: 'navy.canvas',
              color: 'ink.primary',
              border: '1px solid',
              borderColor: 'navy.border',
              borderRadius: 'md',
              p: '10px 12px',
              fontSize: '13.5px',
              outline: 'none'
            })}
          />
          <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: '8px' })}>
            <span className={css({ fontSize: '12px', color: 'ink.muted' })}>
              Active Channel: <strong className={css({ color: 'navy.highlight' })}>{activeChannel}</strong>
            </span>
            <button
              type="submit"
              disabled={sendMessageMutation.isPending}
              className={css({
                bg: 'navy.cta',
                color: '#FDFCFB',
                border: 'none',
                borderRadius: 'sm',
                px: '16px',
                py: '8px',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer'
              })}
            >
              {sendMessageMutation.isPending ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </form>
      </main>

      <ArtifactWorkbench />
      <AiSecurityDrawer open={aiDrawerOpen} onClose={() => setAiDrawerOpen(false)} />
    </div>
  );
}

const shellStyle = css({
  display: 'flex',
  height: '100vh',
  width: '100vw',
  overflow: 'hidden',
  bg: 'navy.canvas'
});
const sidebarStyle = css({
  bg: 'navy.surface',
  borderRight: '1px solid',
  borderColor: 'navy.border',
  overflowY: 'auto',
  overflowX: 'hidden',
  flexShrink: 0
});
const sectionStyle = css({
  p: '12px 16px',
  borderBottom: '1px solid',
  borderColor: 'navy.border'
});
const sectionTitleStyle = css({
  fontSize: '10.5px',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.07em',
  color: 'ink.muted',
  mb: '8px'
});
const stickyHeaderStyle = css({
  position: 'sticky',
  top: 0,
  zIndex: 10,
  bg: 'navy.surface',
  borderBottom: '1px solid',
  borderColor: 'navy.border',
  p: '10px 16px',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  gap: '10px'
});
const iconBtnStyle = css({
  bg: 'navy.canvas',
  color: 'navy.highlight',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'sm',
  p: '6px',
  display: 'inline-flex',
  cursor: 'pointer'
});
const secondaryBtnStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
  bg: 'navy.canvas',
  color: 'ink.secondary',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'sm',
  px: '10px',
  py: '6px',
  fontSize: '12px',
  cursor: 'pointer'
});
const checkpointBtnStyle = css({
  bg: 'navy.cta',
  color: '#FDFCFB',
  border: '1px solid',
  borderColor: 'navy.cta',
  borderRadius: 'sm',
  px: '12px',
  py: '6px',
  fontSize: '12px',
  fontWeight: 700,
  cursor: 'pointer'
});
