import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'TUT South Campus — Open Lab System',
  description: 'Real-time lab availability for TUT South Campus.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-surface text-foreground antialiased">{children}</body>
    </html>
  );
}
