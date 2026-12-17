import Link from 'next/link';
import { CenteredScreen } from '@/components/ui/ScreenShell';
import { css } from 'styled-system/css';

export default function UnderMaintenancePage() {
  return (
    <CenteredScreen maxWidth="460px">
      <div className={css({ textAlign: 'center' })}>
        <h1 className={css({ fontSize: '22px', fontWeight: 800, m: 0 })}>Under Maintenance</h1>
        <p className={css({ fontSize: '13px', color: 'ink.secondary', mt: '8px', mb: '18px' })}>
          LIKHI is undergoing a brief scheduled upgrade to improve simulation performance. We will be back shortly.
        </p>
        <Link href="/" className={css({ display: 'inline-block', bg: 'navy.cta', color: '#FDFCFB', textDecoration: 'none', borderRadius: '999px', px: '20px', py: '10px', fontSize: '13px', fontWeight: 600 })}>
          Back to Home
        </Link>
      </div>
    </CenteredScreen>
  );
}
