'use client';

import { motion } from 'framer-motion';

/**
 * 3D neumorphic recessed circular logo coin.
 * Rolls out from behind the login card (direction="left" | "right") on mount,
 * and rolls 360deg on hover.
 */
export function LikhiCoinLogo({
  size = 'lg',
  variant = 'both',
  rollFrom = 'none'
}: {
  size?: 'xl' | 'lg' | 'sm';
  variant?: 'emblem' | 'wordmark' | 'both';
  rollFrom?: 'left' | 'right' | 'none';
}) {
  const dim = size === 'xl' ? 148 : size === 'lg' ? 112 : 56;
  const logoH = size === 'xl' ? '74px' : size === 'lg' ? '26px' : '15px';
  const wordmarkW = size === 'xl' ? '106px' : 'auto';
  const insetShadow =
    size === 'sm'
      ? 'inset 8px 8px 16px #868686, inset -8px -8px 16px #ffffff'
      : 'inset 22px 22px 44px #868686, inset -22px -22px 44px #ffffff';

  const initialAnim =
    rollFrom === 'left'
      ? { x: 240, rotate: 360, scale: 0.72, opacity: 0 }
      : rollFrom === 'right'
        ? { x: -240, rotate: -360, scale: 0.72, opacity: 0 }
        : { rotateY: 180, scale: 0.9, opacity: 0 };

  const targetAnim =
    rollFrom === 'none'
      ? { rotateY: 0, scale: 1, opacity: 1 }
      : { x: 0, rotate: 0, scale: 1, opacity: 1 };

  return (
    <div style={{ perspective: 900, display: 'inline-block', flexShrink: 0, position: 'relative', zIndex: 1 }}>
      <motion.div
        initial={initialAnim}
        animate={targetAnim}
        whileHover={{ rotate: rollFrom === 'right' ? 360 : -360 }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        style={{
          width: dim,
          height: dim,
          borderRadius: '112px',
          background: '#e0e0e0',
          boxShadow: insetShadow,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: size === 'lg' ? '4px' : '2px',
          padding: size === 'xl' ? '14px' : size === 'lg' ? '8px' : '4px',
          transformStyle: 'preserve-3d',
          cursor: 'pointer'
        }}
        title="LIKHI"
      >
        {(variant === 'emblem' || variant === 'both') && (
          <img
            src="/likhi-emblem.png"
            alt="LIKHI Emblem"
            style={{
              height: variant === 'emblem' ? logoH : size === 'sm' ? '15px' : '26px',
              width: 'auto',
              objectFit: 'contain'
            }}
          />
        )}
        {(variant === 'wordmark' || variant === 'both') && (
          <img
            src="/likhi-wordmark.png"
            alt="LIKHI"
            style={{
              width: variant === 'wordmark' ? wordmarkW : 'auto',
              height: variant === 'wordmark' ? 'auto' : size === 'sm' ? '15px' : '26px',
              objectFit: 'contain',
              filter: 'invert(1) hue-rotate(180deg) contrast(1.15)'
            }}
          />
        )}
      </motion.div>
    </div>
  );
}
