'use client';

import { motion } from 'framer-motion';
import { useMutation } from '@tanstack/react-query';
import { ArrowRight, Building2, Layers, Users } from 'lucide-react';
import { css } from 'styled-system/css';
import { useLikhiStore } from '@/store/likhiStore';
import type { LikhiSession } from '@/types/likhi';

export function KtWelcomeScreen() {
  const session = useLikhiStore((s) => s.session);
  const setSession = useLikhiStore((s) => s.setSession);
  const setActiveChannel = useLikhiStore((s) => s.setActiveChannel);

  const completeKtMutation = useMutation({
    mutationFn: async () => {
      if (!session) throw new Error('No session');
      const res = await fetch(`/api/sessions/${session.id}/message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel: 'kt-hub', markKtComplete: true })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to complete KT');
      return data.session as LikhiSession;
    },
    onSuccess: (updated) => {
      setSession(updated);
      setActiveChannel('live-meet');
    }
  });

  if (!session) return null;

  return (
    <div className={wrapStyle}>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className={containerStyle}
      >
        {/* Top Bar */}
        <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: '16px', mb: '20px', borderBottom: '1px solid', borderColor: 'navy.border', flexWrap: 'wrap', gap: '10px' })}>
          <div className={css({ display: 'flex', alignItems: 'center', gap: '10px' })}>
            <img src="/likhi-emblem.png" alt="LIKHI" className={css({ width: '36px', height: 'auto' })} />
            <div>
              <div className={css({ fontSize: '12px', fontWeight: 700, color: 'navy.cta', textTransform: 'uppercase', letterSpacing: '0.06em' })}>
                Project Onboarding &amp; Knowledge Transfer
              </div>
              <h1 className={css({ fontSize: '22px', fontWeight: 800, m: 0, color: 'ink.primary' })}>
                Welcome to {session.scenario.clientName}
              </h1>
            </div>
          </div>
          <span className={css({ fontSize: '12px', fontWeight: 700, px: '10px', py: '4px', borderRadius: '999px', bg: 'navy.cta', color: '#FDFCFB' })}>
            {session.roleFocus} • {session.profile.experienceLevel}
          </span>
        </div>

        {/* Assigned Skill Set Banner */}
        {session.profile.targetSkills.length > 0 && (
          <div className={css({ mb: '18px', p: '12px 14px', borderRadius: 'md', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border', display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' })}>
            <span className={css({ fontSize: '12px', fontWeight: 700, color: 'ink.primary' })}>
              Project Tailored To Your Skills:
            </span>
            {session.profile.targetSkills.map((skill) => (
              <span
                key={skill}
                className={css({
                  fontSize: '11.5px',
                  fontWeight: 600,
                  px: '10px',
                  py: '3px',
                  borderRadius: '999px',
                  bg: 'rgba(35, 65, 118, 0.1)',
                  color: 'navy.cta'
                })}
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        {/* 3 Guided Cards: Company Brief, System KT, Team Roster */}
        <div className={css({ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', mb: '22px' })}>
          <div className={cardStyle}>
            <div className={cardHeadStyle}>
              <Building2 size={16} /> Company &amp; Delivery Model
            </div>
            <p className={css({ fontSize: '13.5px', fontWeight: 700, m: '0 0 6px', color: 'ink.primary' })}>
              {session.scenario.projectTitle}
            </p>
            <div className={css({ fontSize: '12.5px', color: 'ink.secondary', mb: '6px' })}>
              <strong>Region:</strong> {session.scenario.region}
            </div>
            <div className={css({ fontSize: '12.5px', color: 'ink.secondary', mb: '6px' })}>
              <strong>Scale:</strong> {session.scenario.size}
            </div>
            <div className={css({ fontSize: '12.5px', color: 'ink.secondary', mb: '6px' })}>
              <strong>Model:</strong> {session.scenario.deliveryModel}
            </div>
            <p className={css({ fontSize: '12px', color: 'ink.muted', m: 0 })}>
              {session.scenario.deliveryRationale}
            </p>
          </div>

          <div className={cardStyle}>
            <div className={cardHeadStyle}>
              <Layers size={16} /> System Landscape &amp; KT
            </div>
            <ul className={css({ pl: '18px', m: '0 0 10px', fontSize: '12.5px', color: 'ink.primary', display: 'flex', flexDirection: 'column', gap: '5px' })}>
              {session.scenario.ktBrief.systemLandscape.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <div className={css({ fontSize: '12px', fontWeight: 600, color: 'navy.cta', mb: '4px' })}>
              Business Drivers
            </div>
            <ul className={css({ pl: '18px', m: 0, fontSize: '12px', color: 'ink.secondary', display: 'flex', flexDirection: 'column', gap: '4px' })}>
              {session.scenario.ktBrief.businessDrivers.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          </div>

          <div className={cardStyle}>
            <div className={cardHeadStyle}>
              <Users size={16} /> Your Delivery Team
            </div>
            <div className={css({ display: 'flex', flexDirection: 'column', gap: '8px' })}>
              {session.team.map((m) => (
                <div key={m.id} className={css({ p: '8px 10px', borderRadius: 'md', bg: 'navy.canvas', border: '1px solid', borderColor: 'navy.border' })}>
                  <div className={css({ fontSize: '12.5px', fontWeight: 700, color: 'ink.primary' })}>
                    {m.name} — <span className={css({ color: 'navy.cta' })}>{m.role}</span>
                  </div>
                  <div className={css({ fontSize: '11.5px', color: 'ink.muted', mt: '2px' })}>
                    {m.priority}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Simulated Assumptions & Enter CTA */}
        <div className={css({ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', pt: '16px', borderTop: '1px solid', borderColor: 'navy.border' })}>
          <div className={css({ fontSize: '12px', color: 'ink.muted' })}>
            {session.scenario.ktBrief.simulatedAssumptions.join(' • ')}
          </div>
          <button
            type="button"
            disabled={completeKtMutation.isPending}
            onClick={() => completeKtMutation.mutate()}
            className={css({
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              bg: 'navy.cta',
              color: '#FDFCFB',
              border: 'none',
              borderRadius: '999px',
              px: '22px',
              py: '11px',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: 'pointer'
            })}
          >
            {completeKtMutation.isPending ? 'Entering Workspace...' : 'Complete KT & Enter Live Workspace'}
            <ArrowRight size={15} />
          </button>
        </div>
      </motion.div>
    </div>
  );
}

const wrapStyle = css({
  minHeight: '100vh',
  bg: 'navy.canvas',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  p: '24px'
});

const containerStyle = css({
  maxWidth: '1040px',
  width: '100%',
  bg: 'navy.surface',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: '20px',
  p: '28px'
});

const cardStyle = css({
  bg: 'navy.canvas',
  border: '1px solid',
  borderColor: 'navy.border',
  borderRadius: '14px',
  p: '16px'
});

const cardHeadStyle = css({
  display: 'flex',
  alignItems: 'center',
  gap: '7px',
  fontSize: '13px',
  fontWeight: 700,
  color: 'navy.cta',
  mb: '10px'
});
