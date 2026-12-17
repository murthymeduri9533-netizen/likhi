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
  const dim = size === 'xl' ? 140 : size === 'lg' ? 104 : 56;
  const logoH = size === 'xl' ? '72px' : size === 'lg' ? '26px' : '15px';
  const wordmarkW = size === 'xl' ? '104px' : 'auto';
  const rim = size === 'sm' ? '3px solid #FFFFFF' : '6px solid #FFFFFF';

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
          borderRadius: '50%',
          border: rim,
          background: 'linear-gradient(145deg, #E6EBF2 0%, #FFFFFF 68%)',
          boxShadow:
            'inset 0 6px 14px rgba(13, 17, 39, 0.16), inset 0 -3px 8px rgba(255, 255, 255, 0.95), 0 14px 32px rgba(13, 17, 39, 0.18)',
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
