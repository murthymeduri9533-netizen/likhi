import { CenteredScreen } from '@/components/ui/ScreenShell';
import { ResetPasswordForm } from '@/components/ui/AuthTemplates';

export default function ResetPasswordV1Page() {
  return (
    <CenteredScreen>
      <ResetPasswordForm loginHref="/auth/login-v1" />
    </CenteredScreen>
  );
}
