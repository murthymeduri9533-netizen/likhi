'use client';

import { useState } from 'react';
import { CenteredScreen } from '@/components/ui/ScreenShell';
import { css } from 'styled-system/css';

export default function ComingSoonPage() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  return (
    <CenteredScreen maxWidth="480px">
      <div className={css({ textAlign: 'center' })}>
        <h1 className={css({ fontSize: '22px', fontWeight: 800, m: 0 })}>AWS VM Practice Labs — Coming Soon</h1>
        <p className={css({ fontSize: '13px', color: 'ink.secondary', mt: '8px', mb: '16px' })}>
          Isolated cloud practice environments are on our roadmap. Leave your email to get notified at launch.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSubscribed(true);
          }}
          className={css({ display: 'flex', gap: '8px' })}
        >
          <input
            type="email"
            required
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={css({ flex: 1, bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', borderRadius: '999px', px: '14px', py: '9px', fontSize: '13px' })}
          />
          <button type="submit" className={css({ bg: 'navy.cta', color: '#FDFCFB', border: 'none', borderRadius: '999px', px: '16px', py: '9px', fontSize: '13px', fontWeight: 600, cursor: 'pointer' })}>
            Notify Me
          </button>
        </form>
        {subscribed && <p className={css({ fontSize: '12px', color: 'navy.cta', mt: '10px', fontWeight: 600 })}>Subscribed: {email}</p>}
      </div>
    </CenteredScreen>
  );
}
