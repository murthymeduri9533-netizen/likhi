import Link from 'next/link';
import { CenteredScreen } from '@/components/ui/ScreenShell';
import { css } from 'styled-system/css';

export default function Error404Page() {
  return (
    <CenteredScreen maxWidth="460px">
      <div className={css({ textAlign: 'center' })}>
        <div className={css({ fontSize: '42px', fontWeight: 900, color: 'navy.cta', lineHeight: 1 })}>404</div>
        <h1 className={css({ fontSize: '20px', fontWeight: 800, mt: '8px', mb: '6px' })}>Page Not Found</h1>
        <p className={css({ fontSize: '13px', color: 'ink.secondary', mb: '18px' })}>
          We couldn&apos;t find the page you are looking for.
        </p>
        <Link href="/" className={css({ display: 'inline-block', bg: 'navy.cta', color: '#FDFCFB', textDecoration: 'none', borderRadius: '999px', px: '20px', py: '10px', fontSize: '13px', fontWeight: 600 })}>
          Back to Home
        </Link>
      </div>
    </CenteredScreen>
  );
}
