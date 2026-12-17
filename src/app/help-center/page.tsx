import { AppBarShell } from '@/components/ui/ScreenShell';
import { css } from 'styled-system/css';

const TOPICS = [
  { title: 'Getting Started & Onboarding', desc: 'How the 4-gate onboarding, KT Hub, and role rosters work.' },
  { title: 'Artifacts & Version Control', desc: 'Managing v0.1 -> v0.2 -> v1.0 -> v1.1 across Use Cases, MoMs, RAID, and RTM.' },
  { title: 'BYO-AI & Local Laptop AI', desc: 'Connecting HTTPS endpoints or opt-in localhost runtimes safely.' }
];

export default function HelpCenterPage() {
  return (
    <AppBarShell title="Help Center">
      <div className={css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' })}>
        {TOPICS.map((t) => (
          <div key={t.title} className={css({ bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', borderRadius: '16px', p: '20px' })}>
            <h3 className={css({ m: '0 0 6px', fontSize: '15px', fontWeight: 700 })}>{t.title}</h3>
            <p className={css({ m: 0, fontSize: '13px', color: 'ink.secondary' })}>{t.desc}</p>
          </div>
        ))}
      </div>
    </AppBarShell>
  );
}
