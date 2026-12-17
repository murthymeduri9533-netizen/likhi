import { SplitScreen } from '@/components/ui/ScreenShell';
import { OtpAuthForm } from '@/components/ui/AuthTemplates';

export default function TwoStepsV2Page() {
  return (
    <SplitScreen
      headline="Two-Factor Authentication"
      subtext="Verify your identity with a 6-digit code from your authenticator app before entering your workspace."
    >
      <OtpAuthForm mode="two-step" loginHref="/auth/login-v2" />
    </SplitScreen>
  );
}
