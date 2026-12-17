'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AppBarShell } from '@/components/ui/ScreenShell';
import { css } from 'styled-system/css';

const PLANS = [
  { name: 'Fresher Starter', monthly: 0, features: ['1 Active Domain Scenario', '80% Milestone Checkpoints', 'Built-in Simulation Engine'] },
  { name: 'Pro (3+ Years)', monthly: 29, features: ['Unlimited Enterprise Scenarios', 'BYO-AI & Local Laptop AI', 'Full Interview Panel + Code Lab'] },
  { name: 'Team / Cohort', monthly: 99, features: ['Multi-Seat Cohort Analytics', 'Custom Domain Scenarios', 'Planned AWS VM Labs Access'] }
];

export default function PricingPage() {
  const [annual, setAnnual] = useState(true);

  return (
    <AppBarShell title="Pricing Plans">
      <div className={css({ display: 'flex', alignItems: 'center', gap: '10px', mb: '20px', fontSize: '13px' })}>
        <label className={css({ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' })}>
          <input type="checkbox" checked={annual} onChange={(e) => setAnnual(e.target.checked)} />
          Annual billing (Save 20%)
        </label>
      </div>
      <div className={css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' })}>
        {PLANS.map((p) => {
          const price = annual ? Math.round(p.monthly * 0.8) : p.monthly;
          return (
            <div key={p.name} className={css({ bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', borderRadius: '18px', p: '22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '14px' })}>
              <div>
                <h3 className={css({ m: 0, fontSize: '17px', fontWeight: 700 })}>{p.name}</h3>
                <div className={css({ fontSize: '28px', fontWeight: 800, my: '10px', color: 'navy.cta' })}>
                  ${price}<span className={css({ fontSize: '13px', fontWeight: 500, color: 'ink.muted' })}>/mo</span>
                </div>
                <ul className={css({ pl: '18px', m: 0, fontSize: '13px', color: 'ink.secondary', display: 'flex', flexDirection: 'column', gap: '6px' })}>
                  {p.features.map((f) => <li key={f}>{f}</li>)}
                </ul>
              </div>
              <Link href="/wizards/checkout" className={css({ textAlign: 'center', bg: 'navy.cta', color: '#FDFCFB', textDecoration: 'none', borderRadius: '999px', py: '10px', fontSize: '13px', fontWeight: 600 })}>
                Choose {p.name}
              </Link>
            </div>
          );
        })}
      </div>
    </AppBarShell>
  );
}
