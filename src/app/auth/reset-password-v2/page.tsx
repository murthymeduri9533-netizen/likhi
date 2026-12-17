import { SplitScreen } from '@/components/ui/ScreenShell';
import { ResetPasswordForm } from '@/components/ui/AuthTemplates';

export default function ResetPasswordV2Page() {
  return (
    <SplitScreen
      headline="Set a strong new password"
      subtext="Protect your simulation history, artifacts, and token settings with a strong password."
    >
      <ResetPasswordForm loginHref="/auth/login-v2" />
    </SplitScreen>
  );
}
