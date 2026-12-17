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
            canvas: { value: '#001F3F' },
            surface: { value: '#003366' },
            border: { value: '#005B96' },
            cta: { value: '#007BFF' },
            highlight: { value: '#AEEEEE' }
          },
          ink: {
            primary: { value: '#F4F8FC' },
            secondary: { value: '#B8D4EA' },
            muted: { value: '#7FA6C9' }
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
