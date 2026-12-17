'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { css } from 'styled-system/css';
import { LikhiWordmark } from '@/components/LikhiWordmark';

const TRANSITION = { duration: 0.2, ease: [0.22, 1, 0.36, 1] as const };

export function CenteredScreen({
  children,
  maxWidth = '430px'
}: {
  children: ReactNode;
  maxWidth?: string;
}) {
  return (
    <div
      className={css({
        minHeight: '100vh',
        bg: 'navy.canvas',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: '24px'
      })}
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={TRANSITION}
        style={{ maxWidth }}
        className={css({
          width: '100%',
          bg: 'navy.surface',
          border: '1px solid',
          borderColor: 'navy.border',
          borderRadius: '24px',
          p: '28px 26px',
          boxShadow: '0 18px 45px rgba(13, 17, 39, 0.08)'
        })}
      >
        <div className={css({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', mb: '14px' })}>
          <img src="/likhi-emblem.png" alt="LIKHI" className={css({ width: '64px', height: 'auto' })} />
          <LikhiWordmark />
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export function SplitScreen({
  headline,
  subtext,
  children
}: {
  headline: string;
  subtext: string;
  children: ReactNode;
}) {
  return (
    <div
      className={css({
        minHeight: '100vh',
        bg: 'navy.canvas',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))'
      })}
    >
      <div
        className={css({
          bg: '#0D1127',
          color: '#FDFCFB',
          p: '40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        })}
      >
        <div className={css({ display: 'flex', alignItems: 'center', gap: '10px' })}>
          <img src="/likhi-emblem.png" alt="LIKHI" className={css({ width: '40px', height: 'auto' })} />
          <LikhiWordmark compact />
        </div>
        <div className={css({ maxWidth: '420px', my: '40px' })}>
          <h2 className={css({ fontSize: '28px', fontWeight: 800, lineHeight: 1.2, m: 0, color: '#FDFCFB' })}>
            {headline}
          </h2>
          <p className={css({ fontSize: '14px', color: '#CBD5E1', mt: '12px', lineHeight: 1.6 })}>
            {subtext}
          </p>
        </div>
        <div className={css({ fontSize: '12px', color: '#8B9CC4' })}>
          <Link href="/screens" className={css({ color: '#F5A600', textDecoration: 'underline' })}>
            Browse all 27 UI Screens
          </Link>
        </div>
      </div>

      <div className={css({ display: 'flex', alignItems: 'center', justifyContent: 'center', p: '32px' })}>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={TRANSITION}
          className={css({
            width: '100%',
            maxWidth: '420px',
            bg: 'navy.surface',
            border: '1px solid',
            borderColor: 'navy.border',
            borderRadius: '20px',
            p: '28px'
          })}
        >
          {children}
        </motion.div>
      </div>
    </div>
  );
}

export function AppBarShell({
  title,
  children
}: {
  title?: string;
  children: ReactNode;
}) {
  return (
    <div className={css({ minHeight: '100vh', bg: 'navy.canvas', display: 'flex', flexDirection: 'column' })}>
      <header
        className={css({
          position: 'sticky',
          top: 0,
          zIndex: 20,
          bg: 'navy.surface',
          borderBottom: '1px solid',
          borderColor: 'navy.border',
          px: '24px',
          py: '12px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap'
        })}
      >
        <Link href="/" className={css({ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none' })}>
          <img src="/likhi-emblem.png" alt="LIKHI" className={css({ width: '32px', height: 'auto' })} />
          <LikhiWordmark compact />
        </Link>
        <nav className={css({ display: 'flex', alignItems: 'center', gap: '14px', fontSize: '13px', fontWeight: 600 })}>
          <Link href="/" className={navLinkStyle}>Simulator</Link>
          <Link href="/screens" className={navLinkStyle}>All Screens</Link>
          <Link href="/pricing" className={navLinkStyle}>Pricing</Link>
          <Link href="/faq" className={navLinkStyle}>FAQ</Link>
          <Link href="/help-center" className={navLinkStyle}>Help Center</Link>
        </nav>
      </header>
      <main className={css({ flex: 1, maxWidth: '1080px', width: '100%', mx: 'auto', p: '28px 20px' })}>
        {title && (
          <h1 className={css({ fontSize: '24px', fontWeight: 800, color: 'ink.primary', mb: '18px', mt: 0 })}>
            {title}
          </h1>
        )}
        {children}
      </main>
    </div>
  );
}

const navLinkStyle = css({
  color: 'ink.secondary',
  textDecoration: 'none',
  _hover: { color: 'navy.cta', textDecoration: 'underline' }
});
