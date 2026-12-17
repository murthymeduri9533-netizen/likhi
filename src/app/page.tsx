'use client';

import { useEffect, useState } from 'react';
import { KtWelcomeScreen } from '@/components/KtWelcomeScreen';
import { OnboardingFlow } from '@/components/OnboardingFlow';
import { WorkspaceShell } from '@/components/WorkspaceShell';
import { useLikhiStore } from '@/store/likhiStore';
import type { LikhiSession } from '@/types/likhi';

export default function HomePage() {
  const session = useLikhiStore((s) => s.session);
  const setSession = useLikhiStore((s) => s.setSession);
  const [hydrated, setHydrated] = useState(false);
  const [authedUser, setAuthedUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((data: { user: { name: string; email: string } | null; session: LikhiSession | null }) => {
        if (data.session) {
          setSession(data.session);
        } else if (data.user) {
          setAuthedUser(data.user);
        }
      })
      .finally(() => setHydrated(true));
  }, [setSession]);

  if (!hydrated) return null;
  if (session && !session.ktCompleted) return <KtWelcomeScreen />;
  if (session) return <WorkspaceShell />;
  return <OnboardingFlow initialStep={authedUser ? 'setup' : 'auth'} initialUser={authedUser} />;
}
