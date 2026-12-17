import { SplitScreen } from '@/components/ui/ScreenShell';
import { OtpAuthForm } from '@/components/ui/AuthTemplates';

export default function VerifyEmailV2Page() {
  return (
    <SplitScreen
      headline="Confirm your email address"
      subtext="Enter the 6-digit verification code sent to your inbox to activate your LIKHI workspace."
    >
      <OtpAuthForm mode="verify-email" loginHref="/auth/login-v2" />
    </SplitScreen>
  );
}
