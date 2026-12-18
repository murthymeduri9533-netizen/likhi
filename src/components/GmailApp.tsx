'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Inbox,
  Link2,
  Mail,
  PenSquare,
  RefreshCw,
  Search,
  Send,
  Star,
  Unlink,
  X
} from 'lucide-react';
import { css } from 'styled-system/css';
import type { ChannelId, LikhiSession } from '@/types/likhi';

interface GmailMessageItem {
  id: string;
  from: string;
  to: string;
  subject: string;
  date: string;
  snippet: string;
  body: string;
  unread: boolean;
  starred: boolean;
  isSent?: boolean;
}

function parseSimulatedEmail(
  msg: LikhiSession['messages'][number],
  corporateEmail: string
): GmailMessageItem {
  const lines = msg.text.split('\n');
  let subject = 'Project Communication';
  let body = msg.text;
  if (lines[0]?.toLowerCase().startsWith('subject:')) {
    subject = lines[0].slice(8).trim();
    body = lines.slice(1).join('\n').trim();
  }
  const isUser = String(msg.personaId || '') === 'user' || msg.speaker.startsWith('You');
  return {
    id: msg.id,
    from: isUser ? `You <${corporateEmail}>` : msg.speaker,
    to: isUser ? 'Project Team' : corporateEmail,
    subject,
    date: msg.time,
    snippet: body.replace(/\s+/g, ' ').slice(0, 90),
    body,
    unread: false,
    starred: false,
    isSent: isUser
  };
}

export function GmailApp({
  session,
  onSendSimulated
}: {
  session: LikhiSession;
  onSendSimulated: (channel: ChannelId, text: string) => Promise<void>;
}) {
  const qc = useQueryClient();
  const corporateEmail = session.vdiProvisioning?.corporateEmail || session.profile.email;

  const [folder, setFolder] = useState<'inbox' | 'starred' | 'sent'>('inbox');
  const [searchText, setSearchText] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [starredIds, setStarredIds] = useState<Record<string, boolean>>({});
  const [composeOpen, setComposeOpen] = useState(false);
  const [connectOpen, setConnectOpen] = useState(false);

  // Compose state
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [replyText, setReplyText] = useState('');

  // Connect real Gmail token state (masked input, cleared immediately on submit)
  const [oauthToken, setOauthToken] = useState('');
  const [statusError, setStatusError] = useState('');

  const statusQuery = useQuery({
    queryKey: ['gmail-status', session.id],
    queryFn: async () => {
      const res = await fetch(`/api/integrations/gmail/status?sessionId=${encodeURIComponent(session.id)}`);
      return res.json() as Promise<{
        connected: boolean;
        email: string | null;
        oauthConfigured: boolean;
      }>;
    }
  });

  const isRealConnected = Boolean(statusQuery.data?.connected);

  const realMessagesQuery = useQuery({
    queryKey: ['gmail-messages', session.id, searchText],
    enabled: isRealConnected,
    queryFn: async () => {
      const params = new URLSearchParams({ sessionId: session.id });
      if (searchText.trim()) params.set('q', searchText.trim());
      const res = await fetch(`/api/integrations/gmail/messages?${params.toString()}`);
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Failed to load Gmail');
      }
      return res.json() as Promise<{
        connected: boolean;
        email: string;
        messages: GmailMessageItem[];
      }>;
    }
  });

  const connectMutation = useMutation({
    mutationFn: async () => {
      setStatusError('');
      const res = await fetch('/api/integrations/gmail/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: session.id, accessToken: oauthToken.trim() })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to connect Gmail');
      return data;
    },
    onSuccess: () => {
      setOauthToken('');
      setConnectOpen(false);
      qc.invalidateQueries({ queryKey: ['gmail-status', session.id] });
      qc.invalidateQueries({ queryKey: ['gmail-messages', session.id] });
    },
    onError: (err: Error) => setStatusError(err.message)
  });

  const disconnectMutation = useMutation({
    mutationFn: async () => {
      await fetch(`/api/integrations/gmail/connect?sessionId=${encodeURIComponent(session.id)}`, {
        method: 'DELETE'
      });
    },
    onSuccess: () => {
      setSelectedId(null);
      qc.invalidateQueries({ queryKey: ['gmail-status', session.id] });
      qc.invalidateQueries({ queryKey: ['gmail-messages', session.id] });
    }
  });

  const sendMutation = useMutation({
    mutationFn: async (payload: { to: string; subject: string; body: string }) => {
      if (isRealConnected) {
        const res = await fetch('/api/integrations/gmail/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: session.id,
            to: payload.to,
            subject: payload.subject,
            message: payload.body
          })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Failed to send via Gmail');
        return;
      }
      await onSendSimulated('email-inbox', `Subject: ${payload.subject}\nTo: ${payload.to}\n\n${payload.body}`);
    },
    onSuccess: () => {
      setComposeOpen(false);
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
      setReplyText('');
      if (isRealConnected) {
        qc.invalidateQueries({ queryKey: ['gmail-messages', session.id] });
      }
    }
  });

  const simulatedMessages = session.messages
    .filter((m) => m.channel === 'email-inbox')
    .map((m) => parseSimulatedEmail(m, corporateEmail))
    .reverse();

  const baseMessages: GmailMessageItem[] = isRealConnected
    ? realMessagesQuery.data?.messages || []
    : simulatedMessages;

  const visibleMessages = baseMessages
    .map((m) => ({ ...m, starred: m.starred || Boolean(starredIds[m.id]) }))
    .filter((m) => {
      if (folder === 'starred' && !m.starred) return false;
      if (folder === 'sent' && !m.isSent) return false;
      if (folder === 'inbox' && m.isSent && !isRealConnected) return false;
      if (!searchText.trim() || isRealConnected) return true;
      const q = searchText.toLowerCase();
      return (
        m.from.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.body.toLowerCase().includes(q)
      );
    });

  const selectedEmail = visibleMessages.find((m) => m.id === selectedId) || null;

  return (
    <div className={css({ display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0, bg: '#FFFFFF', borderRadius: 'md', border: '1px solid', borderColor: 'navy.border', overflow: 'hidden' })}>
      {/* Gmail Top Bar */}
      <div className={css({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', px: '14px', py: '10px', bg: '#F6F8FC', borderBottom: '1px solid #E2E8F0', flexWrap: 'wrap' })}>
        <div className={css({ display: 'flex', alignItems: 'center', gap: '8px' })}>
          <span className={css({ width: '28px', height: '28px', borderRadius: '8px', bg: '#EA4335', color: '#FFFFFF', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' })}>
            <Mail size={15} />
          </span>
          <span className={css({ fontSize: '15px', fontWeight: 700, color: '#1E293B' })}>Gmail</span>
          <span className={css({ fontSize: '11px', fontWeight: 600, px: '8px', py: '2px', borderRadius: '999px', bg: isRealConnected ? '#DCFCE7' : '#E0E7FF', color: isRealConnected ? '#166534' : '#1E40AF' })}>
            {isRealConnected ? `Real Gmail: ${statusQuery.data?.email}` : `WorkMail: ${corporateEmail}`}
          </span>
        </div>

        {/* Search Input */}
        <div className={css({ position: 'relative', flex: '1 1 200px', maxWidth: '340px' })}>
          <Search size={14} className={css({ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#64748B', pointerEvents: 'none' })} />
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search mail"
            className={css({ width: '100%', bg: '#EAF1FB', border: 'none', borderRadius: '999px', pl: '32px', pr: '12px', py: '7px', fontSize: '12.5px', color: '#0F172A', outline: 'none' })}
          />
        </div>

        {/* Actions */}
        <div className={css({ display: 'flex', alignItems: 'center', gap: '6px' })}>
          <button
            type="button"
            onClick={() =>
              isRealConnected
                ? realMessagesQuery.refetch()
                : qc.invalidateQueries({ queryKey: ['gmail-status', session.id] })
            }
            title="Refresh Inbox"
            className={toolBtnStyle}
          >
            <RefreshCw size={13} /> Sync
          </button>
          {isRealConnected ? (
            <button
              type="button"
              onClick={() => disconnectMutation.mutate()}
              className={css({ display: 'inline-flex', alignItems: 'center', gap: '5px', px: '10px', py: '6px', borderRadius: '999px', border: '1px solid #FCA5A5', bg: '#FEF2F2', color: '#991B1B', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer' })}
            >
              <Unlink size={12} /> Disconnect
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConnectOpen(true)}
              className={css({ display: 'inline-flex', alignItems: 'center', gap: '5px', px: '11px', py: '6px', borderRadius: '999px', border: 'none', bg: '#0B57D0', color: '#FFFFFF', fontSize: '11.5px', fontWeight: 600, cursor: 'pointer' })}
            >
              <Link2 size={12} /> Connect Real Gmail
            </button>
          )}
        </div>
      </div>

      {/* Main Gmail Body: Sidebar + List/Reader */}
      <div className={css({ display: 'grid', gridTemplateColumns: '175px 1fr', flex: 1, minHeight: 0 })}>
        {/* Left Rail */}
        <div className={css({ bg: '#F6F8FC', p: '12px 10px', borderRight: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '4px' })}>
          <button
            type="button"
            onClick={() => setComposeOpen(true)}
            className={css({ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', bg: '#C2E7FF', color: '#001D35', border: 'none', borderRadius: '14px', py: '10px', px: '14px', fontSize: '13px', fontWeight: 700, cursor: 'pointer', mb: '10px', boxShadow: '0 1px 3px rgba(0,0,0,0.12)' })}
          >
            <PenSquare size={15} /> Compose
          </button>

          <button type="button" onClick={() => { setFolder('inbox'); setSelectedId(null); }} className={navBtnStyle(folder === 'inbox')}>
            <Inbox size={14} /> Inbox
            <span className={css({ ml: 'auto', fontSize: '11px', fontWeight: 700 })}>{baseMessages.length}</span>
          </button>
          <button type="button" onClick={() => { setFolder('starred'); setSelectedId(null); }} className={navBtnStyle(folder === 'starred')}>
            <Star size={14} /> Starred
          </button>
          <button type="button" onClick={() => { setFolder('sent'); setSelectedId(null); }} className={navBtnStyle(folder === 'sent')}>
            <Send size={14} /> Sent
          </button>
        </div>

        {/* Right Area: Message List OR Reading Pane */}
        <div className={css({ display: 'flex', flexDirection: 'column', minHeight: 0, overflowY: 'auto', bg: '#FFFFFF' })}>
          {selectedEmail ? (
            <div className={css({ display: 'flex', flexDirection: 'column', height: '100%', p: '16px', overflowY: 'auto' })}>
              <div className={css({ display: 'flex', alignItems: 'center', gap: '10px', pb: '12px', borderBottom: '1px solid #E2E8F0' })}>
                <button type="button" onClick={() => setSelectedId(null)} className={toolBtnStyle}>
                  <ArrowLeft size={14} /> Back
                </button>
                <h2 className={css({ fontSize: '16px', fontWeight: 700, color: '#0F172A', m: 0 })}>{selectedEmail.subject}</h2>
              </div>

              <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', py: '10px', fontSize: '12px', color: '#475569' })}>
                <div>
                  <strong className={css({ color: '#0F172A' })}>{selectedEmail.from}</strong>
                  <div>to {selectedEmail.to}</div>
                </div>
                <span>{selectedEmail.date}</span>
              </div>

              <div className={css({ flex: 1, fontSize: '13.5px', color: '#1E293B', whiteSpace: 'pre-wrap', lineHeight: 1.65, py: '10px' })}>
                {selectedEmail.body}
              </div>

              {/* Quick Reply */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!replyText.trim()) return;
                  sendMutation.mutate({
                    to: selectedEmail.from,
                    subject: selectedEmail.subject.startsWith('Re:') ? selectedEmail.subject : `Re: ${selectedEmail.subject}`,
                    body: replyText.trim()
                  });
                }}
                className={css({ mt: '12px', pt: '12px', borderTop: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: '8px' })}
              >
                <textarea
                  rows={3}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Reply to ${selectedEmail.from}...`}
                  className={css({ width: '100%', p: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '13px', outline: 'none' })}
                />
                <div className={css({ display: 'flex', justifyContent: 'flex-end' })}>
                  <button
                    type="submit"
                    disabled={sendMutation.isPending || !replyText.trim()}
                    className={css({ display: 'inline-flex', alignItems: 'center', gap: '6px', bg: '#0B57D0', color: '#FFFFFF', border: 'none', borderRadius: '999px', px: '16px', py: '8px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' })}
                  >
                    <Send size={13} /> {sendMutation.isPending ? 'Sending...' : 'Send Reply'}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className={css({ display: 'flex', flexDirection: 'column' })}>
              {realMessagesQuery.isLoading && (
                <div className={css({ p: '20px', fontSize: '13px', color: '#64748B' })}>Loading your Gmail inbox...</div>
              )}
              {visibleMessages.length === 0 ? (
                <div className={css({ p: '28px', textAlign: 'center', fontSize: '13px', color: '#64748B' })}>
                  No messages in {folder}.
                </div>
              ) : (
                visibleMessages.map((em) => (
                  <div
                    key={em.id}
                    onClick={() => setSelectedId(em.id)}
                    className={css({
                      display: 'grid',
                      gridTemplateColumns: '28px 190px 1fr 90px',
                      alignItems: 'center',
                      gap: '10px',
                      px: '14px',
                      py: '10px',
                      borderBottom: '1px solid #F1F5F9',
                      bg: em.unread ? '#F8FAFC' : '#FFFFFF',
                      cursor: 'pointer',
                      _hover: { bg: '#F1F5F9' }
                    })}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setStarredIds((prev) => ({ ...prev, [em.id]: !prev[em.id] }));
                      }}
                      className={css({ bg: 'transparent', border: 'none', cursor: 'pointer', color: em.starred ? '#F59E0B' : '#94A3B8', p: 0 })}
                    >
                      <Star size={15} fill={em.starred ? '#F59E0B' : 'none'} />
                    </button>
                    <div className={css({ fontSize: '12.5px', fontWeight: em.unread ? 700 : 600, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' })}>
                      {em.from}
                    </div>
                    <div className={css({ fontSize: '12.5px', color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' })}>
                      <strong className={css({ color: '#0F172A' })}>{em.subject}</strong>
                      <span className={css({ color: '#64748B' })}> — {em.snippet}</span>
                    </div>
                    <div className={css({ fontSize: '11px', color: '#64748B', textAlign: 'right', whiteSpace: 'nowrap' })}>
                      {em.date.slice(0, 16)}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Compose Modal */}
      {composeOpen && (
        <div className={modalBackdropStyle}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!composeTo.trim() || !composeBody.trim()) return;
              sendMutation.mutate({
                to: composeTo.trim(),
                subject: composeSubject.trim() || 'Project Update',
                body: composeBody.trim()
              });
            }}
            className={modalCardStyle}
          >
            <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '10px' })}>
              <strong className={css({ fontSize: '14px', color: '#0F172A' })}>New Message</strong>
              <button type="button" onClick={() => setComposeOpen(false)} className={css({ bg: 'transparent', border: 'none', cursor: 'pointer' })}>
                <X size={16} />
              </button>
            </div>
            <input value={composeTo} onChange={(e) => setComposeTo(e.target.value)} placeholder="To (e.g., stakeholder@client.com)" required className={modalInputStyle} />
            <input value={composeSubject} onChange={(e) => setComposeSubject(e.target.value)} placeholder="Subject" required className={modalInputStyle} />
            <textarea rows={5} value={composeBody} onChange={(e) => setComposeBody(e.target.value)} placeholder="Write your email..." required className={modalInputStyle} />
            <button type="submit" disabled={sendMutation.isPending} className={css({ bg: '#0B57D0', color: '#FFFFFF', border: 'none', borderRadius: '999px', py: '9px', fontSize: '13px', fontWeight: 700, cursor: 'pointer' })}>
              {sendMutation.isPending ? 'Sending...' : isRealConnected ? 'Send via Real Gmail' : 'Send WorkMail'}
            </button>
          </form>
        </div>
      )}

      {/* Connect Real Gmail Modal */}
      {connectOpen && (
        <div className={modalBackdropStyle}>
          <div className={modalCardStyle}>
            <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '8px' })}>
              <strong className={css({ fontSize: '14px', color: '#0F172A' })}>Connect Real Gmail Account</strong>
              <button type="button" onClick={() => setConnectOpen(false)} className={css({ bg: 'transparent', border: 'none', cursor: 'pointer' })}>
                <X size={16} />
              </button>
            </div>
            <p className={css({ fontSize: '12px', color: '#475569', m: '0 0 10px', lineHeight: 1.5 })}>
              Sync your real Gmail inbox and send emails directly inside LIKHI&apos;s Virtual PC. Tokens are verified over HTTPS, held only in server memory, and never logged.
            </p>

            {statusQuery.data?.oauthConfigured && (
              <a
                href={`/api/integrations/gmail/auth?sessionId=${encodeURIComponent(session.id)}`}
                className={css({ display: 'block', textAlign: 'center', bg: '#0B57D0', color: '#FFFFFF', borderRadius: '999px', py: '9px', fontSize: '13px', fontWeight: 700, textDecoration: 'none', mb: '10px' })}
              >
                Continue with Google OAuth 2.0
              </a>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!oauthToken.trim()) return;
                connectMutation.mutate();
              }}
              className={css({ display: 'flex', flexDirection: 'column', gap: '8px' })}
            >
              <label className={css({ fontSize: '11.5px', fontWeight: 600, color: '#334155' })}>
                Google OAuth Access Token (gmail.readonly + gmail.send)
              </label>
              <input
                type="password"
                value={oauthToken}
                onChange={(e) => setOauthToken(e.target.value)}
                placeholder="Paste OAuth access token..."
                required
                className={modalInputStyle}
              />
              {statusError && (
                <div className={css({ fontSize: '11.5px', color: '#991B1B', bg: '#FEF2F2', p: '7px 10px', borderRadius: '6px' })}>
                  {statusError}
                </div>
              )}
              <button type="submit" disabled={connectMutation.isPending} className={css({ bg: '#0F2052', color: '#FFFFFF', border: 'none', borderRadius: '999px', py: '9px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer' })}>
                {connectMutation.isPending ? 'Verifying with Google...' : 'Connect & Sync Real Gmail'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const toolBtnStyle = css({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px',
  px: '10px',
  py: '5px',
  borderRadius: '999px',
  border: '1px solid #CBD5E1',
  bg: '#FFFFFF',
  color: '#334155',
  fontSize: '11.5px',
  fontWeight: 600,
  cursor: 'pointer'
});

const navBtnStyle = (active: boolean) =>
  css({
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    width: '100%',
    px: '12px',
    py: '8px',
    borderRadius: '999px',
    border: 'none',
    bg: active ? '#D3E3FD' : 'transparent',
    color: active ? '#001D35' : '#475569',
    fontSize: '12.5px',
    fontWeight: active ? 700 : 500,
    cursor: 'pointer'
  });

const modalBackdropStyle = css({
  position: 'fixed',
  inset: 0,
  bg: 'rgba(13, 17, 39, 0.5)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1200,
  p: '16px'
});

const modalCardStyle = css({
  width: '100%',
  maxWidth: '440px',
  bg: '#FFFFFF',
  borderRadius: '14px',
  p: '18px',
  boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
  display: 'flex',
  flexDirection: 'column',
  gap: '9px'
});

const modalInputStyle = css({
  width: '100%',
  p: '9px 11px',
  borderRadius: '8px',
  border: '1px solid #CBD5E1',
  fontSize: '12.5px',
  outline: 'none'
});
