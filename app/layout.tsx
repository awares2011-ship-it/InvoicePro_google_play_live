import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'InvoicePro — Smart Invoice Generator',
  description: 'Create professional GST invoices in seconds. 100% free, offline-ready, no signup needed.',
  keywords: ['invoice', 'GST', 'billing', 'PDF', 'invoice generator', 'free invoice'],
  manifest: '/manifest.json',
  appleWebApp: { capable: true, statusBarStyle: 'default', title: 'InvoicePro' },
  openGraph: {
    title: 'InvoicePro — Smart Invoice Generator',
    description: 'Create professional GST invoices in seconds. Free, offline-ready.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#6366f1' },
    { media: '(prefers-color-scheme: dark)',  color: '#4f46e5' },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/icons/favicon-32.png" sizes="32x32" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <script dangerouslySetInnerHTML={{
          __html: `
            try {
              var p = JSON.parse(localStorage.getItem('ip_profile_v2') || '{}');
              if (p.theme === 'dark') document.documentElement.classList.add('dark');
            } catch(e){}
          `
        }} />
      </head>
      <body>
        {children}
        <script dangerouslySetInnerHTML={{
          __html: `
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', function() {
                navigator.serviceWorker.register('/sw.js').catch(function(){});
              });
            }
          `
        }} />
      </body>
    </html>
  );
}
