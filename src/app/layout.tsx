import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Providers } from '@/components/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'LIKHI — Multi-Agent IT Delivery Simulator',
  description:
    'Interactive multi-agent BA & PM training simulator with Login, Profile, Domain Auto-Alignment, KT Hub, Live Meet TTS, and 80% Checkpoint Gates.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
