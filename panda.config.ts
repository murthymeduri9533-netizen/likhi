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
            canvas: { value: '#0D1127' },
            surface: { value: '#0F2052' },
            border: { value: '#234176' },
            cta: { value: '#234176' },
            highlight: { value: '#FDFCFB' }
          },
          ink: {
            primary: { value: '#FDFCFB' },
            secondary: { value: '#CBD5E1' },
            muted: { value: '#8B9CC4' }
          },
          status: {
            pass: { value: '#22C55E' },
            warn: { value: '#F59E0B' },
            danger: { value: '#EF4444' }
          }
        },
        fonts: {
          sans: { value: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' },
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
