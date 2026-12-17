/* VeerGame Clone — Root Layout */

import type { Metadata, Viewport } from 'next';
import '@/app/globals.css';

export const metadata: Metadata = {
  title: 'VeerGame Clone',
  description: 'Gaming platform with wallet, games, and promotions',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
  themeColor: '#111217',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'VeerGame Clone',
  },
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#111217',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-bg-base text-text-primary">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
        <div id="modal-portal" className="modal-portal" />
        <div id="toast-container" className="toast-container" />
      </body>
    </html>
  );
}