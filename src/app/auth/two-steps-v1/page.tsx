import { CenteredScreen } from '@/components/ui/ScreenShell';
import { OtpAuthForm } from '@/components/ui/AuthTemplates';

export default function TwoStepsV1Page() {
  return (
    <CenteredScreen>
      <OtpAuthForm mode="two-step" loginHref="/auth/login-v1" />
    </CenteredScreen>
  );
}
