'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ShieldCheck, X } from 'lucide-react';
import { css } from 'styled-system/css';
import { useLikhiStore } from '@/store/likhiStore';
import type { AiProviderMode, PublicAiConfig } from '@/lib/aiConnector';

export function AiSecurityDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const session = useLikhiStore((s) => s.session);
  const setSession = useLikhiStore((s) => s.setSession);

  const [mode, setMode] = useState<AiProviderMode>('builtin');
  const [model, setModel] = useState('gpt-4o-mini');
  const [remoteEndpoint, setRemoteEndpoint] = useState('https://api.openai.com/v1/chat/completions');
  const [apiKey, setApiKey] = useState('');
  const [localEndpoint, setLocalEndpoint] = useState('http://127.0.0.1:11434/v1/chat/completions');
  const [localOptIn, setLocalOptIn] = useState(false);
  const [healthMsg, setHealthMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { data: aiConfig, refetch } = useQuery({
    queryKey: ['ai-config', session?.id],
    enabled: Boolean(open && session?.id),
    queryFn: async () => {
      const res = await fetch(`/api/ai/config?sessionId=${session!.id}`);
      return (await res.json()) as PublicAiConfig;
    }
  });

  const saveMutation = useMutation({
    mutationFn: async () => {
      setErrorMsg('');
      const res = await fetch('/api/ai/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: session!.id,
          mode,
          model,
          remoteEndpoint,
          localEndpoint,
          localOptIn,
          apiKey
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save AI config');
      return data as PublicAiConfig;
    },
    onSuccess: () => {
      setApiKey(''); // Never retain raw secret in client state after submit
      refetch();
    },
    onError: (e: Error) => setErrorMsg(e.message)
  });

  const revokeMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/ai/config?sessionId=${session!.id}`, { method: 'DELETE' });
      return (await res.json()) as PublicAiConfig;
    },
    onSuccess: () => {
      setApiKey('');
      setMode('builtin');
      refetch();
    }
  });

  const healthMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/ai/health', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ localEndpoint, localOptIn })
      });
      return (await res.json()) as { reachable: boolean; models: string[]; message: string };
    },
    onSuccess: (data) => {
      setHealthMsg(data.message);
      if (data.models.length > 0) setModel(data.models[0]);
    }
  });

  const capMutation = useMutation({
    mutationFn: async (caps: { softCapTokens: number; hardCapTokens: number }) => {
      const res = await fetch(`/api/sessions/${session!.id}/tokens`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(caps)
      });
      const data = await res.json();
      return data.session;
    },
    onSuccess: (updated) => setSession(updated)
  });

  if (!open || !session) return null;

  const usage = session.tokenUsage;
  const softWarning = usage.totalTokens >= usage.softCapTokens;

  return (
    <div className={overlayStyle}>
      <div className={drawerStyle}>
        <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: '12px', borderBottom: '1px solid', borderColor: 'navy.border' })}>
          <div className={css({ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15px', fontWeight: 700, color: 'navy.highlight' })}>
            <ShieldCheck size={17} /> AI Connector, Token Meter &amp; Security
          </div>
          <button type="button" onClick={onClose} className={closeBtnStyle}>
            <X size={16} />
          </button>
        </div>

        {/* Token Consumption Breakdown */}
        <div className={panelBoxStyle}>
          <div className={css({ fontSize: '12px', fontWeight: 700, color: 'navy.highlight', mb: '6px' })}>
            Session Token Usage (Estimates)
          </div>
          <div className={css({ fontSize: '12px', color: 'ink.primary', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' })}>
            <div>Input: <strong>{usage.totalInputTokens.toLocaleString()}</strong></div>
            <div>Output: <strong>{usage.totalOutputTokens.toLocaleString()}</strong></div>
            <div>Total: <strong>{usage.totalTokens.toLocaleString()}</strong></div>
            <div>Est. Cost (Estimate): <strong>${usage.estimatedCostUsd.toFixed(5)}</strong></div>
          </div>
          <div className={css({ fontSize: '11px', color: softWarning ? 'status.warn' : 'ink.secondary', mt: '6px' })}>
            Soft Cap: {usage.softCapTokens.toLocaleString()} | Hard Cap: {usage.hardCapTokens.toLocaleString()}
            {softWarning ? ' (Soft cap reached)' : ''}
          </div>
          <div className={css({ display: 'flex', gap: '6px', mt: '8px' })}>
            <button
              type="button"
              onClick={() => capMutation.mutate({ softCapTokens: 25_000, hardCapTokens: 60_000 })}
              className={smallBtnStyle}
            >
              Conservative Cap (25k/60k)
            </button>
            <button
              type="button"
              onClick={() => capMutation.mutate({ softCapTokens: 50_000, hardCapTokens: 120_000 })}
              className={smallBtnStyle}
            >
              Standard Cap (50k/120k)
            </button>
          </div>
          {Object.keys(usage.byChannel).length > 0 && (
            <div className={css({ fontSize: '11px', color: 'ink.muted', mt: '8px' })}>
              By Channel: {Object.entries(usage.byChannel).map(([k, v]) => `${k}: ${v}`).join(' | ')}
            </div>
          )}
        </div>

        {/* BYO-AI & Local Laptop AI */}
        <div className={panelBoxStyle}>
          <div className={css({ fontSize: '12px', fontWeight: 700, color: 'navy.highlight', mb: '6px' })}>
            Model Routing (Active: {aiConfig?.mode || 'builtin'} | Key Stored: {aiConfig?.hasKey ? 'Masked (Encrypted)' : 'None'})
          </div>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value as AiProviderMode)}
            className={inputStyle}
          >
            <option value="builtin">Default Platform Simulation (Zero-Key)</option>
            <option value="byo-ai">Bring Your Own AI (HTTPS Encrypted Vault)</option>
            <option value="local-laptop">Local Laptop AI (127.0.0.1 / localhost Opt-In)</option>
          </select>

          {mode === 'byo-ai' && (
            <div className={css({ display: 'flex', flexDirection: 'column', gap: '8px', mt: '8px' })}>
              <input
                className={inputStyle}
                value={remoteEndpoint}
                onChange={(e) => setRemoteEndpoint(e.target.value)}
                placeholder="HTTPS Endpoint (https://...)"
              />
              <input
                className={inputStyle}
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="Model name (e.g., gpt-4o-mini)"
              />
              <input
                className={inputStyle}
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="API Key (masked; encrypted in server memory, never re-displayed)"
              />
            </div>
          )}

          {mode === 'local-laptop' && (
            <div className={css({ display: 'flex', flexDirection: 'column', gap: '8px', mt: '8px' })}>
              <input
                className={inputStyle}
                value={localEndpoint}
                onChange={(e) => setLocalEndpoint(e.target.value)}
                placeholder="http://127.0.0.1:11434/v1/chat/completions"
              />
              <label className={css({ fontSize: '12px', color: 'ink.secondary', display: 'flex', gap: '6px', alignItems: 'center' })}>
                <input
                  type="checkbox"
                  checked={localOptIn}
                  onChange={(e) => setLocalOptIn(e.target.checked)}
                />
                I explicitly opt in to connect to this approved loopback host (127.0.0.1 / localhost)
              </label>
              <div className={css({ display: 'flex', gap: '8px', alignItems: 'center' })}>
                <button
                  type="button"
                  onClick={() => healthMutation.mutate()}
                  className={smallBtnStyle}
                >
                  Check Local Health &amp; Models
                </button>
                <input
                  className={inputStyle}
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                  placeholder="Local model (e.g., llama3.2)"
                />
              </div>
              {healthMsg && <div className={css({ fontSize: '11px', color: 'navy.highlight' })}>{healthMsg}</div>}
            </div>
          )}

          {errorMsg && (
            <div className={css({ fontSize: '12px', color: '#FCA5A5', mt: '8px' })}>{errorMsg}</div>
          )}

          <div className={css({ display: 'flex', justifyContent: 'space-between', mt: '10px' })}>
            <button
              type="button"
              onClick={() => revokeMutation.mutate()}
              className={smallBtnStyle}
            >
              Clear / Revoke Secrets
            </button>
            <button
              type="button"
              onClick={() => saveMutation.mutate()}
              className={css({
                bg: 'navy.cta',
                color: 'ink.primary',
                border: 'none',
                borderRadius: 'sm',
                px: '12px',
                py: '6px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer'
              })}
            >
              Save AI Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const overlayStyle = css({
  position: 'fixed',
  inset: 0,
  bg: 'rgba(15, 20, 40, 0.78)',
  zIndex: 50,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  p: '20px'
});
const drawerStyle = css({
  width: '100%',
  maxWidth: '540px',
  bg: 'navy.surface',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'lg',
  p: '18px',
  display: 'flex',
  flexDirection: 'column',
  gap: '14px'
});
const panelBoxStyle = css({
  bg: 'navy.canvas',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'md',
  p: '12px'
});
const closeBtnStyle = css({
  bg: 'navy.canvas',
  color: 'ink.secondary',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'sm',
  p: '4px',
  cursor: 'pointer'
});
const inputStyle = css({
  width: '100%',
  bg: 'navy.surface',
  color: 'ink.primary',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'sm',
  px: '8px',
  py: '6px',
  fontSize: '12px',
  outline: 'none'
});
const smallBtnStyle = css({
  bg: 'navy.surface',
  color: 'ink.secondary',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'sm',
  px: '8px',
  py: '5px',
  fontSize: '11px',
  cursor: 'pointer'
});
