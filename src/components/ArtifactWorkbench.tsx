'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { css } from 'styled-system/css';
import { useLikhiStore } from '@/store/likhiStore';
import type { LikhiSession } from '@/types/likhi';

type TabKey =
  | 'useCases'
  | 'userStories'
  | 'processFlow'
  | 'raidLog'
  | 'moms'
  | 'rtm'
  | 'uatTrackers'
  | 'raciMatrix'
  | 'changeRequests'
  | 'codeLab';

const TABS: Array<{ key: TabKey; label: string }> = [
  { key: 'useCases', label: 'Use Cases' },
  { key: 'userStories', label: 'Jira Board' },
  { key: 'processFlow', label: 'BPMN/UML' },
  { key: 'raidLog', label: 'RAID' },
  { key: 'moms', label: 'MoMs' },
  { key: 'rtm', label: 'RTM' },
  { key: 'uatTrackers', label: 'UAT' },
  { key: 'raciMatrix', label: 'RACI' },
  { key: 'changeRequests', label: 'CRs' },
  { key: 'codeLab', label: 'Code Lab' }
];

export function ArtifactWorkbench() {
  const session = useLikhiStore((s) => s.session);
  const setSession = useLikhiStore((s) => s.setSession);
  const [activeTab, setActiveTab] = useState<TabKey>('useCases');
  const [artId, setArtId] = useState('');
  const [artVer, setArtVer] = useState('v0.2');
  const [artSummary, setArtSummary] = useState('');
  const [artDesc, setArtDesc] = useState('');
  const [codeSnippet, setCodeSnippet] = useState(
    'async function submitRequest(payload) {\n  if (!payload.requiredField) throw new Error("400");\n  try { return await callCoreApi(payload); } catch { return queueRetry(payload, auditLogId); }\n}'
  );
  const [codeResult, setCodeResult] = useState<{
    passed: boolean;
    checks: Array<{ name: string; ok: boolean; detail: string }>;
    tracedTo: string;
  } | null>(null);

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

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!session) throw new Error('No session');
      let item: Record<string, unknown> = {
        id: artId.trim(),
        version: artVer.trim() || 'v0.2',
        status: 'In Review',
        changeSummary: artSummary.trim() || 'Updated via Workbench',
        title: artDesc.trim(),
        description: artDesc.trim(),
        narrative: artDesc.trim(),
        decisions: artDesc.trim()
      };
      if (activeTab === 'rtm') {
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
        body: JSON.stringify({ kind: activeTab, item })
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

  if (!session) return null;

  const renderContent = () => {
    if (activeTab === 'codeLab') {
      return (
        <div className={cardStyle}>
          <div className={css({ fontSize: '12px', fontWeight: 700, color: 'navy.highlight', mb: '6px' })}>
            Code-Practice Simulator (Grounded in UC-001 &amp; US-001)
          </div>
          <textarea
            rows={5}
            value={codeSnippet}
            onChange={(e) => setCodeSnippet(e.target.value)}
            className={css({ ...inputSmallRaw, width: '100%', fontFamily: 'mono', mb: '8px' })}
          />
          <button
            type="button"
            onClick={() => codeMutation.mutate()}
            className={css({
              bg: 'navy.cta',
              color: 'ink.primary',
              border: 'none',
              borderRadius: 'sm',
              px: '10px',
              py: '6px',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer'
            })}
          >
            Run Contract &amp; Traceability Check
          </button>
          {codeResult && (
            <div className={css({ mt: '10px', fontSize: '11.5px' })}>
              <div className={css({ fontWeight: 700, color: codeResult.passed ? 'status.pass' : 'status.warn', mb: '4px' })}>
                {codeResult.passed ? 'PASSED' : 'NEEDS FIXES'} — {codeResult.tracedTo}
              </div>
              {codeResult.checks.map((c) => (
                <div key={c.name} className={css({ color: c.ok ? 'ink.primary' : 'status.warn', mb: '3px' })}>
                  {c.ok ? '✓' : '✗'} <strong>{c.name}:</strong> {c.detail}
                </div>
              ))}
            </div>
          )}
          <div className={css({ mt: '10px', pt: '8px', borderTop: '1px dashed', borderColor: 'navy.border', fontSize: '11px', color: 'ink.muted' })}>
            Future Roadmap: Isolated AWS VM practice environments are planned (not yet enabled in this release).
          </div>
        </div>
      );
    }

    if (activeTab === 'processFlow') {
      const flow = session.artifacts.processFlow;
      return (
        <div className={cardStyle}>
          <div className={css({ fontSize: '13px', fontWeight: 700, mb: '10px', color: 'navy.highlight' })}>
            {flow.title}
          </div>
          {flow.nodes.map((n) => (
            <div
              key={n.step}
              className={css({
                p: '8px 10px',
                mb: '6px',
                bg: 'navy.canvas',
                borderRadius: 'sm',
                borderLeft: '3px solid',
                borderLeftColor:
                  n.type === 'gateway' ? 'status.warn' : n.type === 'exception' ? 'status.danger' : 'navy.cta'
              })}
            >
              <div className={css({ fontSize: '11px', fontWeight: 700, color: 'navy.highlight' })}>
                Step {n.step} — {n.lane}
              </div>
              <div className={css({ fontSize: '12px', color: 'ink.primary' })}>{n.label}</div>
            </div>
          ))}
        </div>
      );
    }

    if (activeTab === 'userStories') {
      const cols: Array<'To Do' | 'In Progress' | 'In Review' | 'Done'> = [
        'To Do',
        'In Progress',
        'In Review',
        'Done'
      ];
      return (
        <div className={css({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' })}>
          {cols.map((col) => {
            const list = session.artifacts.userStories.filter((st) => st.status === col);
            return (
              <div key={col} className={cardStyle}>
                <div className={css({ fontSize: '11px', fontWeight: 700, color: 'navy.highlight', mb: '6px' })}>
                  {col} ({list.length})
                </div>
                {list.length === 0 ? (
                  <div className={css({ fontSize: '11px', color: 'ink.muted' })}>Empty</div>
                ) : (
                  list.map((st) => (
                    <div key={st.id} className={css({ p: '6px', bg: 'navy.canvas', borderRadius: 'sm', mb: '4px' })}>
                      <div className={css({ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700 })}>
                        <span>{st.id}</span>
                        <span className={verBadgeStyle}>{st.version}</span>
                      </div>
                      <div className={css({ fontSize: '11px', color: 'ink.secondary', mt: '2px' })}>{st.narrative}</div>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      );
    }

    const items = session.artifacts[activeTab] as unknown as Array<Record<string, unknown>>;
    return items.map((item, idx) => {
      const id = String(item.id || item.reqId || item.deliverable || idx);
      const version = item.version ? String(item.version) : '';
      const summary = String(
        item.title ||
          item.description ||
          (item.brdRef
            ? `${item.brdRef} -> ${item.useCaseId} -> ${item.storyId}`
            : `R: ${item.R} | A: ${item.A} | C: ${item.C} | I: ${item.I}`)
      );
      const extra = String(item.exceptionFlow || item.mitigation || item.decisions || item.testCaseId || item.impact || '');
      const history = Array.isArray(item.versionHistory)
        ? (item.versionHistory as Array<{ version: string; status: string }>)
        : [];

      return (
        <div key={id} className={cardStyle}>
          <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '4px' })}>
            <strong className={css({ fontSize: '12px', color: 'navy.highlight' })}>{id}</strong>
            {version && <span className={verBadgeStyle}>{version}</span>}
          </div>
          <div className={css({ fontSize: '12px', color: 'ink.primary' })}>{summary}</div>
          {extra && <div className={css({ fontSize: '11px', color: 'ink.secondary', mt: '4px' })}>{extra}</div>}
          {history.length > 0 && (
            <div className={css({ fontSize: '10px', color: 'ink.muted', mt: '6px', pt: '4px', borderTop: '1px dashed', borderColor: 'navy.border' })}>
              History: {history.map((h) => `${h.version} (${h.status})`).join(' -> ')}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <aside className={workbenchStyle}>
      <div className={css({ p: '12px 14px', borderBottom: '1px solid', borderColor: 'navy.border' })}>
        <div className={css({ fontSize: '13px', fontWeight: 700, mb: '8px', color: 'ink.primary' })}>
          Artifacts, Tools &amp; Version Control
        </div>
        <div className={css({ display: 'flex', flexWrap: 'wrap', gap: '4px' })}>
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={css({
                fontSize: '11px',
                px: '7px',
                py: '4px',
                borderRadius: 'sm',
                border: '1px solid',
                borderColor: activeTab === t.key ? 'navy.highlight' : 'navy.border',
                bg: activeTab === t.key ? 'navy.cta' : 'navy.canvas',
                color: activeTab === t.key ? 'ink.primary' : 'ink.secondary',
                cursor: 'pointer'
              })}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className={css({ flex: 1, overflowY: 'auto', p: '12px', display: 'flex', flexDirection: 'column', gap: '10px' })}>
        {renderContent()}

        {activeTab !== 'processFlow' && activeTab !== 'raciMatrix' && activeTab !== 'codeLab' && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (artId.trim() && artDesc.trim()) saveMutation.mutate();
            }}
            className={css({
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              pt: '10px',
              borderTop: '1px solid',
              borderColor: 'navy.border'
            })}
          >
            <strong className={css({ fontSize: '12px', color: 'navy.highlight' })}>
              Add / Bump Version ({activeTab})
            </strong>
            <input
              className={inputSmallStyle}
              value={artId}
              onChange={(e) => setArtId(e.target.value)}
              placeholder="ID (e.g., UC-001 or REQ-002)"
              required
            />
            <input
              className={inputSmallStyle}
              value={artVer}
              onChange={(e) => setArtVer(e.target.value)}
              placeholder="Version (v0.2, v1.0, v1.1)"
            />
            <input
              className={inputSmallStyle}
              value={artSummary}
              onChange={(e) => setArtSummary(e.target.value)}
              placeholder="Change summary"
            />
            <textarea
              className={inputSmallStyle}
              rows={2}
              value={artDesc}
              onChange={(e) => setArtDesc(e.target.value)}
              placeholder="Content / Flows / Decision / RTM mapping"
              required
            />
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className={css({
                bg: 'navy.cta',
                color: 'ink.primary',
                border: 'none',
                borderRadius: 'sm',
                py: '8px',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer'
              })}
            >
              {saveMutation.isPending ? 'Saving...' : 'Save Versioned Artifact'}
            </button>
          </form>
        )}
      </div>
    </aside>
  );
}

const workbenchStyle = css({
  width: '380px',
  flexShrink: 0,
  bg: 'navy.surface',
  borderLeft: '1px solid',
  borderColor: 'navy.border',
  display: 'flex',
  flexDirection: 'column',
  height: '100vh'
});
const cardStyle = css({
  bg: 'navy.canvas',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'md',
  p: '10px'
});
const verBadgeStyle = css({
  bg: 'rgba(35, 65, 118, 0.55)',
  color: 'navy.highlight',
  border: '1px solid',
  borderColor: 'navy.highlight',
  px: '6px',
  py: '1px',
  borderRadius: 'sm',
  fontSize: '10px',
  fontWeight: 700
});
const inputSmallRaw = {
  bg: 'navy.canvas',
  color: 'ink.primary',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: 'sm',
  px: '8px',
  py: '6px',
  fontSize: '12px',
  outline: 'none'
};
const inputSmallStyle = css(inputSmallRaw);
