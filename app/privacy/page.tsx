import Header from '@/components/Header';
import Link from 'next/link';
import { Shield, ArrowLeft } from 'lucide-react';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <Header />
      <main className="max-w-3xl mx-auto px-4 pt-8">
        <div className="flex items-center gap-3 mb-8">
          <Link href="/" className="btn btn-ghost p-2"><ArrowLeft className="w-4 h-4" /></Link>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-display font-bold text-2xl text-[var(--color-text)]">Privacy Policy</h1>
        </div>
        <div className="card p-6 md:p-8 prose prose-sm max-w-none text-[var(--color-text-2)] space-y-6">
          <p className="text-[var(--color-muted)] text-sm">Last updated: January 2025</p>
          {[
            {
              title: 'Data Storage',
              body: 'InvoicePro stores all your data locally on your device using your browser\'s localStorage. No data is ever sent to any server. We do not collect, transmit, or store any personal information on external servers.'
            },
            {
              title: 'No Registration Required',
              body: 'InvoicePro works completely offline without requiring any account creation, email, or personal information. Your invoices, business profile, and settings are stored entirely on your device.'
            },
            {
              title: 'Advertising',
              body: 'InvoicePro may display advertisements via Google AdSense or AdMob. These ad networks may use cookies to serve relevant ads. You can opt out of personalized ads via Google\'s Ad Settings. We do not share your invoice data with advertisers.'
            },
            {
              title: 'Cookies',
              body: 'InvoicePro itself does not use cookies. Third-party ad networks may use cookies for ad personalization. Your theme preference and business profile are stored in localStorage, not cookies.'
            },
            {
              title: 'Data Deletion',
              body: 'To delete all your data, clear your browser\'s localStorage or use the "Reset to Defaults" option in Settings. On mobile, uninstalling the app removes all locally stored data.'
            },
            {
              title: 'Open Source',
              body: 'InvoicePro is open source. You can inspect the source code to verify our privacy claims. No hidden analytics, tracking pixels, or data collection code is present.'
            },
            {
              title: 'Contact',
              body: 'For privacy-related questions, please use the Contact page.'
            },
          ].map(({ title, body }) => (
            <div key={title}>
              <h2 className="font-display font-bold text-base text-[var(--color-text)] mb-2">{title}</h2>
              <p className="text-sm leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
