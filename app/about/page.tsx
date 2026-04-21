import Header from '@/components/Header';
import Link from 'next/link';
import { ArrowLeft, FileText, Zap, Shield, Wifi, Download, Smartphone } from 'lucide-react';

const FEATURES = [
  { icon: Zap,        title: 'Instant PDF',     desc: 'Generate professional PDF invoices in under a second with your brand colors.' },
  { icon: Shield,     title: 'Private by Default', desc: 'All data stays on your device. No servers, no accounts, no data collection.' },
  { icon: Wifi,       title: 'Works Offline',   desc: 'Full PWA support. Install once, use anywhere — even without internet.' },
  { icon: Download,   title: 'Free Forever',    desc: 'No subscription, no paywalls. All core features are free.' },
  { icon: Smartphone, title: 'Mobile-First',    desc: 'Designed for smartphones first, beautiful on all screen sizes.' },
  { icon: FileText,   title: 'Multi-Color',     desc: '8 professional color themes for your invoice PDFs.' },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <Header />
      <main className="max-w-3xl mx-auto px-4 pt-8 space-y-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="btn btn-ghost p-2"><ArrowLeft className="w-4 h-4" /></Link>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md">
            <FileText className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-display font-bold text-2xl text-[var(--color-text)]">About InvoicePro</h1>
        </div>

        {/* Hero card */}
        <div
          className="rounded-2xl p-8 text-white text-center"
          style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 60%, #a78bfa 100%)' }}
        >
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h2 className="font-display font-bold text-2xl mb-2">InvoicePro v2.0</h2>
          <p className="text-indigo-100 text-sm max-w-sm mx-auto">
            The simplest way to create professional GST invoices, download PDFs, and track payments — all offline.
          </p>
        </div>

        {/* Features */}
        <div>
          <h2 className="section-heading">Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-100 to-violet-100 dark:from-indigo-900/40 dark:to-violet-900/40 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4 h-4 text-indigo-500" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-[var(--color-text)] mb-0.5">{title}</p>
                  <p className="text-xs text-[var(--color-muted)] leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 text-center">
          <p className="text-sm text-[var(--color-muted)] mb-3">Ready to create your first invoice?</p>
          <Link href="/create" className="btn btn-primary mx-auto">
            Create Invoice
          </Link>
        </div>
      </main>
    </div>
  );
}
