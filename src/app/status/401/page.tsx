import Link from 'next/link';
import { CenteredScreen } from '@/components/ui/ScreenShell';
import { css } from 'styled-system/css';

export default function Error401Page() {
  return (
    <CenteredScreen maxWidth="460px">
      <div className={css({ textAlign: 'center' })}>
        <div className={css({ fontSize: '42px', fontWeight: 900, color: 'navy.cta', lineHeight: 1 })}>401</div>
        <h1 className={css({ fontSize: '20px', fontWeight: 800, mt: '8px', mb: '6px' })}>You are not authorized</h1>
        <p className={css({ fontSize: '13px', color: 'ink.secondary', mb: '18px' })}>
          Your session may have expired or you do not have permission to access this workspace.
        </p>
        <Link href="/auth/login-v1" className={css({ display: 'inline-block', bg: 'navy.cta', color: '#FDFCFB', textDecoration: 'none', borderRadius: '999px', px: '20px', py: '10px', fontSize: '13px', fontWeight: 600 })}>
          Sign In
        </Link>
      </div>
    </CenteredScreen>
  );
}
