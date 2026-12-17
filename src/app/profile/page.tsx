'use client';

import { AppBarShell } from '@/components/ui/ScreenShell';
import { useLikhiStore } from '@/store/likhiStore';
import { css } from 'styled-system/css';

export default function UserProfilePage() {
  const session = useLikhiStore((s) => s.session);
  const name = session?.profile.name || 'Ananya Rao';
  const email = session?.profile.email || 'ananya.rao@delivery-sim.io';
  const role = session?.roleFocus || 'BA + PM';
  const level = session?.profile.experienceLevel || '3+ Years Experienced';
  const skills = session?.profile.targetSkills || [
    'Real-time use cases & functional cases',
    'RAID logs & change control',
    'UAT & go-live readiness'
  ];

  return (
    <AppBarShell title="User Profile">
      <div className={css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '18px' })}>
        <div className={cardStyle}>
          <div className={css({ width: '56px', height: '56px', borderRadius: '999px', bg: 'navy.cta', color: '#FDFCFB', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 800, mb: '12px' })}>
            {name.slice(0, 2).toUpperCase()}
          </div>
          <h2 className={css({ m: 0, fontSize: '18px', fontWeight: 700 })}>{name}</h2>
          <p className={css({ m: '4px 0', fontSize: '13px', color: 'ink.muted' })}>{email}</p>
          <div className={css({ mt: '10px', fontSize: '12.5px', color: 'ink.secondary' })}>
            <strong>Role Focus:</strong> {role} | <strong>Level:</strong> {level}
          </div>
        </div>

        <div className={cardStyle}>
          <h3 className={css({ m: '0 0 10px', fontSize: '15px', fontWeight: 700 })}>Target Competencies</h3>
          <div className={css({ display: 'flex', flexWrap: 'wrap', gap: '6px' })}>
            {skills.map((sk) => (
              <span key={sk} className={css({ fontSize: '12px', px: '10px', py: '5px', borderRadius: '999px', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border' })}>
                {sk}
              </span>
            ))}
          </div>
        </div>
      </div>
    </AppBarShell>
  );
}

const cardStyle = css({
  bg: 'navy.surface',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: '16px',
  p: '22px'
});
