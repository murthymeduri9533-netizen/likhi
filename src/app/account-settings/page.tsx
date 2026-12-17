'use client';

import { useState } from 'react';
import { AppBarShell } from '@/components/ui/ScreenShell';
import { css } from 'styled-system/css';

export default function AccountSettingsPage() {
  const [tab, setTab] = useState<'general' | 'security'>('security');
  const [googleLinked, setGoogleLinked] = useState(true);
  const [appleLinked, setAppleLinked] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  return (
    <AppBarShell title="Account Settings">
      <div className={css({ display: 'flex', gap: '8px', mb: '18px' })}>
        {(['general', 'security'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={css({
              bg: tab === t ? 'navy.cta' : 'navy.surface',
              color: tab === t ? '#FDFCFB' : 'ink.primary',
              border: '1px solid',
              borderColor: 'navy.border',
              borderRadius: '999px',
              px: '16px',
              py: '8px',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer'
            })}
          >
            {t === 'general' ? 'General' : 'Security & Linked Accounts'}
          </button>
        ))}
      </div>

      {tab === 'general' ? (
        <div className={cardStyle}>
          <label className={labelStyle}>Display Name</label>
          <input className={inputStyle} defaultValue="Ananya Rao" />
          <button type="button" onClick={() => setStatusMsg('Profile updated.')} className={primaryBtn}>
            Save Profile
          </button>
        </div>
      ) : (
        <div className={css({ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '640px' })}>
          <div className={cardStyle}>
            <h3 className={css({ m: '0 0 10px', fontSize: '15px', fontWeight: 700 })}>Linked OAuth Accounts</h3>
            <div className={rowStyle}>
              <span>Google Account</span>
              <button type="button" onClick={() => setGoogleLinked((v) => !v)} className={secondaryBtn}>
                {googleLinked ? 'Unlink Google' : 'Link Google'}
              </button>
            </div>
            <div className={rowStyle}>
              <span>Apple Account</span>
              <button type="button" onClick={() => setAppleLinked((v) => !v)} className={secondaryBtn}>
                {appleLinked ? 'Unlink Apple' : 'Link Apple'}
              </button>
            </div>
          </div>

          <div className={cardStyle}>
            <h3 className={css({ m: '0 0 10px', fontSize: '15px', fontWeight: 700 })}>Update Email / Phone (Requires OTP)</h3>
            <input className={inputStyle} placeholder="New email or phone number" />
            <button type="button" onClick={() => setStatusMsg('OTP sent for contact update.')} className={primaryBtn}>
              Send Verification OTP
            </button>
          </div>

          <div className={cardStyle}>
            <h3 className={css({ m: '0 0 10px', fontSize: '15px', fontWeight: 700, color: '#991B1B' })}>Danger Zone</h3>
            <button type="button" onClick={() => setStatusMsg('Account deletion requires confirmation.')} className={css({ bg: '#991B1B', color: '#FDFCFB', border: 'none', borderRadius: '999px', px: '16px', py: '9px', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' })}>
              Delete Account
            </button>
          </div>
        </div>
      )}

      {statusMsg && <div className={css({ mt: '12px', fontSize: '13px', fontWeight: 600, color: 'navy.cta' })}>{statusMsg}</div>}
    </AppBarShell>
  );
}

const cardStyle = css({ maxWidth: '640px', bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', borderRadius: '16px', p: '20px', display: 'flex', flexDirection: 'column', gap: '10px' });
const rowStyle = css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13.5px', py: '6px' });
const labelStyle = css({ fontSize: '13px', fontWeight: 600 });
const inputStyle = css({ width: '100%', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', borderRadius: 'md', px: '12px', py: '9px', fontSize: '13.5px' });
const primaryBtn = css({ alignSelf: 'flex-start', bg: 'navy.cta', color: '#FDFCFB', border: 'none', borderRadius: '999px', px: '18px', py: '9px', fontWeight: 600, fontSize: '12.5px', cursor: 'pointer' });
const secondaryBtn = css({ bg: 'navy.canvas', color: 'ink.primary', border: '1px solid', borderColor: 'navy.border', borderRadius: '999px', px: '14px', py: '6px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' });
