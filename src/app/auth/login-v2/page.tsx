import { SplitScreen } from '@/components/ui/ScreenShell';
import { LoginForm } from '@/components/ui/AuthTemplates';

export default function LoginV2Page() {
  return (
    <SplitScreen
      headline="Welcome back to LIKHI"
      subtext="Resume your client implementation, inspect RAID & RTM updates, and clear your next 80% milestone gate."
    >
      <LoginForm registerHref="/auth/register-v2" forgotHref="/auth/forgot-password-v2" />
    </SplitScreen>
  );
}
