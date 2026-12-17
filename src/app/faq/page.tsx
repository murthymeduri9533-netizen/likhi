'use client';

import { useState } from 'react';
import { AppBarShell } from '@/components/ui/ScreenShell';
import { css } from 'styled-system/css';

const FAQS = [
  { q: 'How does the 80% milestone checkpoint work?', a: 'Each milestone is scored across Elicitation, Frameworks (BABOK/PMBOK/MoSCoW), Artifact Versioning, and Traceability. Scores >= 80% unlock the next milestone; below 80% triggers Mentor modeling and retry.' },
  { q: 'Do I need an external AI API key to run LIKHI?', a: 'No. LIKHI runs out of the box with its built-in simulation engine, and optionally supports encrypted BYO-AI or local laptop AI.' },
  { q: 'Why does LIKHI assign tools automatically?', a: 'Real IT teams inherit Jira, Confluence, BPMN, and RTM/RAID trackers. LIKHI assigns them automatically so you focus on BA/PM execution.' }
];

export default function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <AppBarShell title="Frequently Asked Questions">
      <div className={css({ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '760px' })}>
        {FAQS.map((item, idx) => (
          <div key={item.q} className={css({ bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', borderRadius: '14px', p: '16px' })}>
            <button
              type="button"
              onClick={() => setOpenIdx(openIdx === idx ? null : idx)}
              className={css({ width: '100%', textAlign: 'left', bg: 'transparent', border: 'none', fontSize: '14.5px', fontWeight: 700, color: 'ink.primary', cursor: 'pointer', display: 'flex', justifyContent: 'space-between' })}
            >
              <span>{item.q}</span>
              <span>{openIdx === idx ? '−' : '+'}</span>
            </button>
            {openIdx === idx && (
              <p className={css({ m: '10px 0 0', fontSize: '13.5px', color: 'ink.secondary', lineHeight: 1.6 })}>
                {item.a}
              </p>
            )}
          </div>
        ))}
      </div>
    </AppBarShell>
  );
}
