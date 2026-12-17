'use client';

import { css } from 'styled-system/css';

/**
 * Vector wordmark matching the LIKHI brand style:
 * Geometric off-white (#F4F2ED) "LIKHI" with gold (#F5A600) lower-right K stroke
 * and "BUILD EXPERIENCE BEFORE YOUR FIRST JOB" tagline.
 */
export function LikhiWordmark({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={css({
        bg: '#0D1127',
        borderRadius: compact ? 'sm' : '12px',
        px: compact ? '8px' : '16px',
        py: compact ? '4px' : '8px',
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: compact ? 'none' : '0 4px 14px rgba(13, 17, 39, 0.14)'
      })}
    >
      <svg
        viewBox="0 0 260 54"
        width={compact ? 70 : 148}
        height={compact ? 15 : 31}
        aria-label="LIKHI"
        role="img"
      >
        {/* L */}
        <path
          d="M8 6 H18 V38 H42 L37 46 H14 Q8 46 8 40 Z"
          fill="#F4F2ED"
        />
        {/* I */}
        <rect x="54" y="6" width="10" height="40" fill="#F4F2ED" />
        {/* K: vertical bar + upper-right diagonal (off-white) + lower-right diagonal (gold) */}
        <rect x="80" y="6" width="10" height="40" fill="#F4F2ED" />
        <polygon points="92,25 113,6 126,6 103,25" fill="#F4F2ED" />
        <polygon points="92,27 103,27 126,46 113,46" fill="#F5A600" />
        {/* H */}
        <rect x="138" y="6" width="10" height="40" fill="#F4F2ED" />
        <rect x="148" y="21" width="24" height="9" fill="#F4F2ED" />
        <rect x="172" y="6" width="10" height="40" fill="#F4F2ED" />
        {/* I */}
        <rect x="198" y="6" width="10" height="40" fill="#F4F2ED" />
      </svg>
      {!compact && (
        <div
          className={css({
            fontSize: '7.5px',
            fontWeight: 700,
            letterSpacing: '0.16em',
            color: '#F5A600',
            mt: '2px',
            whiteSpace: 'nowrap'
          })}
        >
          BUILD EXPERIENCE BEFORE YOUR FIRST JOB
        </div>
      )}
    </div>
  );
}
