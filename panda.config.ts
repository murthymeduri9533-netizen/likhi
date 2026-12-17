import { defineConfig } from '@pandacss/dev';

export default defineConfig({
  preflight: true,
  include: ['./src/**/*.{js,jsx,ts,tsx}'],
  exclude: [],
  outdir: 'styled-system',
  theme: {
    extend: {
      tokens: {
        colors: {
          navy: {
            canvas: { value: '#FDFCFB' },
            surface: { value: '#F3F5FA' },
            border: { value: '#D6DFED' },
            cta: { value: '#0F2052' },
            highlight: { value: '#234176' }
          },
          ink: {
            primary: { value: '#0D1127' },
            secondary: { value: '#234176' },
            muted: { value: '#5B6B8C' }
          },
          status: {
            pass: { value: '#22C55E' },
            warn: { value: '#F59E0B' },
            danger: { value: '#EF4444' }
          }
        },
        fonts: {
          sans: { value: 'var(--font-open-sans), "Open Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
          mono: { value: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace' }
        },
        radii: {
          sm: { value: '6px' },
          md: { value: '8px' },
          lg: { value: '12px' }
        }
      }
    }
  }
});
