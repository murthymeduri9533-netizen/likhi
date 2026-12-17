import { CenteredScreen } from '@/components/ui/ScreenShell';
import { ForgotPasswordForm } from '@/components/ui/AuthTemplates';

export default function ForgotPasswordV1Page() {
  return (
    <CenteredScreen>
      <ForgotPasswordForm loginHref="/auth/login-v1" />
    </CenteredScreen>
  );
}
