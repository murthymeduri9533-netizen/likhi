'use client';

import { useState } from 'react';
import { AppBarShell } from '@/components/ui/ScreenShell';
import { css } from 'styled-system/css';

export default function AccountSettingsPage() {
  const [saved, setSaved] = useState(false);
  const [notifyEmail, setNotifyEmail] = useState(true);
  const [ttsEnabled, setTtsEnabled] = useState(true);

  return (
    <AppBarShell title="Account Settings">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSaved(true);
        }}
        className={css({ maxWidth: '640px', bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', borderRadius: '16px', p: '24px', display: 'flex', flexDirection: 'column', gap: '16px' })}
      >
        <div>
          <label className={labelStyle}>Display Name</label>
          <input className={inputStyle} defaultValue="Ananya Rao" />
        </div>
        <div>
          <label className={labelStyle}>Notification &amp; Voice Preferences</label>
          <label className={checkStyle}>
            <input type="checkbox" checked={notifyEmail} onChange={(e) => setNotifyEmail(e.target.checked)} />
            Receive milestone checkpoint &amp; MoM summaries
          </label>
          <label className={checkStyle}>
            <input type="checkbox" checked={ttsEnabled} onChange={(e) => setTtsEnabled(e.target.checked)} />
            Enable Live Meet multi-persona TTS voices
          </label>
        </div>
        {saved && <div className={css({ fontSize: '12.5px', color: 'navy.cta', fontWeight: 600 })}>Settings saved.</div>}
        <button type="submit" className={css({ alignSelf: 'flex-start', bg: 'navy.cta', color: '#FDFCFB', border: 'none', borderRadius: '999px', px: '20px', py: '10px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' })}>
          Save Changes
        </button>
      </form>
    </AppBarShell>
  );
}

const labelStyle = css({ display: 'block', fontSize: '13px', fontWeight: 600, mb: '6px' });
const inputStyle = css({ width: '100%', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', borderRadius: 'md', px: '12px', py: '9px', fontSize: '13.5px' });
const checkStyle = css({ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', mb: '6px', cursor: 'pointer' });
