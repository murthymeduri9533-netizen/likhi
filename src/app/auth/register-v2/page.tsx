import { SplitScreen } from '@/components/ui/ScreenShell';
import { RegisterForm } from '@/components/ui/AuthTemplates';

export default function RegisterV2Page() {
  return (
    <SplitScreen
      headline="Build Experience Before Your First Job"
      subtext="Create your LIKHI account to practice BA & PM delivery across realistic client implementations."
    >
      <RegisterForm loginHref="/auth/login-v2" />
    </SplitScreen>
  );
}
