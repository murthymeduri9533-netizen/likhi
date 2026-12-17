import { AppBarShell } from '@/components/ui/ScreenShell';
import { LoginForm } from '@/components/ui/AuthTemplates';
import { css } from 'styled-system/css';

export default function LoginAppBarPage() {
  return (
    <AppBarShell>
      <div className={css({ maxWidth: '420px', mx: 'auto', mt: '24px', bg: 'navy.surface', border: '1px solid', borderColor: 'navy.border', borderRadius: '20px', p: '26px' })}>
        <LoginForm registerHref="/auth/register-v1" forgotHref="/auth/forgot-password-v1" />
      </div>
    </AppBarShell>
  );
}
