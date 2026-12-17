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
            canvas: { value: '#1A1A2E' },
            surface: { value: '#16213E' },
            border: { value: '#0F3460' },
            cta: { value: '#E94560' },
            highlight: { value: '#F9F9F9' }
          },
          ink: {
            primary: { value: '#F9F9F9' },
            secondary: { value: '#CBD5E1' },
            muted: { value: '#8A99B8' }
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
