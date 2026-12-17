import { CenteredScreen } from '@/components/ui/ScreenShell';
import { RegisterForm } from '@/components/ui/AuthTemplates';

export default function RegisterV1Page() {
  return (
    <CenteredScreen>
      <RegisterForm loginHref="/auth/login-v1" />
    </CenteredScreen>
  );
}
