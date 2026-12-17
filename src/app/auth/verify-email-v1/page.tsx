import { CenteredScreen } from '@/components/ui/ScreenShell';
import { OtpAuthForm } from '@/components/ui/AuthTemplates';

export default function VerifyEmailV1Page() {
  return (
    <CenteredScreen>
      <OtpAuthForm mode="verify-email" loginHref="/auth/login-v1" />
    </CenteredScreen>
  );
}
