import { SplitScreen } from '@/components/ui/ScreenShell';
import { ForgotPasswordForm } from '@/components/ui/AuthTemplates';

export default function ForgotPasswordV2Page() {
  return (
    <SplitScreen
      headline="Recover your LIKHI access"
      subtext="We will send a secure, time-limited password reset link to your registered email."
    >
      <ForgotPasswordForm loginHref="/auth/login-v2" />
    </SplitScreen>
  );
}
