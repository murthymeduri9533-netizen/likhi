import type { Metadata } from 'next';
import { Cinzel, Open_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { Providers } from '@/components/Providers';
import './globals.css';

const openSans = Open_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-open-sans',
  display: 'swap'
});

const cinzel = Cinzel({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-logo-serif',
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'LIKHI — Multi-Agent IT Delivery Simulator',
  description:
    'Interactive multi-agent BA & PM training simulator with Login, Profile, Domain Auto-Alignment, KT Hub, Live Meet TTS, and 80% Checkpoint Gates.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${openSans.variable} ${cinzel.variable}`}>
      <body className={openSans.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
