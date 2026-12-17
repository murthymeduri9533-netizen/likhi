import { CenteredScreen } from '@/components/ui/ScreenShell';
import { LoginForm } from '@/components/ui/AuthTemplates';

export default function LoginV1Page() {
  return (
    <CenteredScreen>
      <LoginForm registerHref="/auth/register-v1" forgotHref="/auth/forgot-password-v1" />
    </CenteredScreen>
  );
}
