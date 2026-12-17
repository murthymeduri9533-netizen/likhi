'use client';

import { motion } from 'framer-motion';

/**
 * 3D recessed white circular logo coin matching the reference rim/shadow style.
 * Animates with a smooth roll from the back side (rotateY: 180 -> 0) on mount
 * and rolls 360deg on hover.
 */
export function LikhiCoinLogo({
  size = 'lg',
  variant = 'both'
}: {
  size?: 'xl' | 'lg' | 'sm';
  variant?: 'emblem' | 'wordmark' | 'both';
}) {
  const dim = size === 'xl' ? 148 : size === 'lg' ? 112 : 56;
  const logoH = size === 'xl' ? '74px' : size === 'lg' ? '26px' : '15px';
  const wordmarkW = size === 'xl' ? '106px' : 'auto';
  const insetShadow =
    size === 'sm'
      ? 'inset 8px 8px 16px #868686, inset -8px -8px 16px #ffffff'
      : 'inset 22px 22px 44px #868686, inset -22px -22px 44px #ffffff';

  return (
    <div style={{ perspective: 900, display: 'inline-block', flexShrink: 0 }}>
      <motion.div
        initial={{ rotateY: 180, scale: 0.9, opacity: 0 }}
        animate={{ rotateY: 0, scale: 1, opacity: 1 }}
        whileHover={{ rotateY: 360 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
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
