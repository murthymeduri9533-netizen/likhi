'use client';

import { OnboardingFlow } from '@/components/OnboardingFlow';
import { WorkspaceShell } from '@/components/WorkspaceShell';
import { useLikhiStore } from '@/store/likhiStore';

export default function HomePage() {
  const session = useLikhiStore((s) => s.session);
  return session ? <WorkspaceShell /> : <OnboardingFlow />;
}
