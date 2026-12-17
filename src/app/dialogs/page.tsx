'use client';

import { useState } from 'react';
import { AppBarShell } from '@/components/ui/ScreenShell';
import { css } from 'styled-system/css';

const DIALOGS = [
  { id: 'confirm', title: 'Confirm Baseline Approval', body: 'Baselining UC-001 to v1.0 locks scope. Any future edits will require a formal Change Request (CR).' },
  { id: 'invite', title: 'Share Workspace Invite', body: 'Invite a peer reviewer or mentor to inspect your RTM and RAID log.' },
  { id: 'revoke', title: 'Revoke BYO-AI Credentials', body: 'This immediately clears all encrypted in-memory API keys for this session.' }
];

export default function DialogExamplesPage() {
  const [active, setActive] = useState<(typeof DIALOGS)[number] | null>(null);

  return (
    <AppBarShell title="Dialog Examples">
      <div className={css({ display: 'flex', gap: '12px', flexWrap: 'wrap' })}>
        {DIALOGS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setActive(d)}
            className={css({ bg: 'navy.cta', color: '#FDFCFB', border: 'none', borderRadius: '999px', px: '18px', py: '10px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' })}
          >
            Open: {d.title}
          </button>
        ))}
      </div>

      {active && (
        <div className={css({ position: 'fixed', inset: 0, bg: 'rgba(13, 17, 39, 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', p: '20px', zIndex: 50 })}>
          <div className={css({ maxWidth: '420px', width: '100%', bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', borderRadius: '18px', p: '22px' })}>
            <h3 className={css({ m: '0 0 8px', fontSize: '17px', fontWeight: 700 })}>{active.title}</h3>
            <p className={css({ m: '0 0 18px', fontSize: '13px', color: 'ink.secondary' })}>{active.body}</p>
            <div className={css({ display: 'flex', justifyContent: 'flex-end', gap: '8px' })}>
              <button type="button" onClick={() => setActive(null)} className={css({ bg: 'navy.canvas', color: 'ink.secondary', border: '1px solid', borderColor: 'navy.border', borderRadius: '999px', px: '14px', py: '8px', fontSize: '12.5px', cursor: 'pointer' })}>
                Cancel
              </button>
              <button type="button" onClick={() => setActive(null)} className={css({ bg: 'navy.cta', color: '#FDFCFB', border: 'none', borderRadius: '999px', px: '16px', py: '8px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' })}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </AppBarShell>
  );
}
