'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  PlusCircle, TrendingUp, CheckCircle, Clock, AlertTriangle,
  ChevronRight, Zap, Sparkles, ArrowUpRight, FileText, BarChart3
} from 'lucide-react';
import Header from '@/components/Header';
import AdBanner from '@/components/AdBanner';
import { getStats, getInvoices, getProfile } from '@/lib/storage';
import { formatCurrency, formatDate } from '@/lib/invoice';
import { TEMPLATE_COLORS, type Invoice } from '@/types';
import clsx from 'clsx';

const STATUS_BADGE: Record<string, string> = {
  draft:   'badge-draft',
  sent:    'badge-sent',
  paid:    'badge-paid',
  overdue: 'badge-overdue',
};

export default function DashboardClient() {
  const [stats,    setStats]    = useState({ total: 0, paid: 0, pending: 0, overdue: 0, count: 0, paidCount: 0, pendingCount: 0, overdueCount: 0, draftCount: 0 });
  const [recent,   setRecent]   = useState<Invoice[]>([]);
  const [currency, setCurrency] = useState('INR');
  const [name,     setName]     = useState('');
  const [mounted,  setMounted]  = useState(false);

  useEffect(() => {
    setMounted(true);
    const profile = getProfile();
    setStats(getStats());
    setRecent(getInvoices().slice(0, 6));
    setCurrency(profile.currency || 'INR');
    setName(profile.companyName || profile.ownerName || '');
  }, []);

  const fc = (n: number) => mounted ? formatCurrency(n, currency) : '—';

  const statCards = [
    { label: 'Total Billed', value: fc(stats.total),   sub: `${stats.count} invoices`,        icon: BarChart3,      accent: 'stat-indigo',  iconColor: 'text-indigo-500'  },
    { label: 'Collected',    value: fc(stats.paid),    sub: `${stats.paidCount} paid`,         icon: CheckCircle,    accent: 'stat-green',   iconColor: 'text-emerald-500' },
    { label: 'Pending',      value: fc(stats.pending), sub: `${stats.pendingCount} sent`,      icon: Clock,          accent: 'stat-blue',    iconColor: 'text-sky-500'     },
    { label: 'Overdue',      value: fc(stats.overdue), sub: `${stats.overdueCount} overdue`,   icon: AlertTriangle,  accent: 'stat-red',     iconColor: 'text-rose-500'    },
  ];

  const quickActions = [
    { href: '/create',   label: 'New Invoice',  desc: 'Create & download PDF',   icon: Sparkles,  grad: 'from-indigo-500 to-violet-500' },
    { href: '/history',  label: 'History',      desc: 'Browse past invoices',    icon: Clock,     grad: 'from-violet-500 to-purple-600' },
    { href: '/settings', label: 'Settings',     desc: 'Customize your profile',  icon: Zap,       grad: 'from-amber-500 to-orange-500'  },
  ];

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <Header />

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">

        {/* ── Ad banner top ─────────────────────────────────────────────── */}
        <AdBanner slot="banner" />

        {/* ── Hero ──────────────────────────────────────────────────────── */}
        <section
          className="rounded-2xl overflow-hidden relative p-6 md:p-8 text-white"
          style={{ background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 60%, #a78bfa 100%)' }}
          data-anim="fade-up"
        >
          {/* Decorative circles */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="absolute bottom-0 left-1/2 w-32 h-32 bg-white/5 rounded-full translate-y-1/2 pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-indigo-200 text-sm font-semibold">
                {mounted && name ? `Welcome, ${name} 👋` : 'Welcome back 👋'}
              </span>
            </div>
            <h1 className="font-display font-bold text-2xl md:text-3xl mb-2 leading-tight">
              Your Invoice Dashboard
            </h1>
            <p className="text-indigo-100 text-sm mb-6 max-w-md">
              Create professional GST invoices in seconds. Free, offline-ready, no signup required.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/create"
                className="flex items-center gap-2 bg-white text-indigo-600 font-bold px-5 py-2.5 rounded-xl text-sm shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                Create Invoice
              </Link>
              <Link
                href="/history"
                className="flex items-center gap-2 bg-white/15 text-white font-semibold px-5 py-2.5 rounded-xl text-sm hover:bg-white/25 transition-all"
              >
                <FileText className="w-4 h-4" />
                View History
              </Link>
            </div>
          </div>
        </section>

        {/* ── Stats ─────────────────────────────────────────────────────── */}
        <section data-anim="fade-up" className="delay-1">
          <h2 className="section-heading">Overview</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {statCards.map(({ label, value, sub, icon: Icon, accent, iconColor }, i) => (
              <div
                key={label}
                className={clsx('card card-hover p-4', accent)}
                style={{ animationDelay: `${i * 0.06}s` }}
                data-anim="fade-up"
              >
                <Icon className={clsx('w-5 h-5 mb-3', iconColor)} />
                <p className="text-[var(--color-muted)] text-xs font-semibold uppercase tracking-wide mb-1">{label}</p>
                <p className="font-display font-bold text-lg text-[var(--color-text)] leading-tight">{value}</p>
                <p className="text-[10px] text-[var(--color-muted)] mt-0.5">{mounted ? sub : '…'}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Quick actions ─────────────────────────────────────────────── */}
        <section data-anim="fade-up" className="delay-2">
          <h2 className="section-heading">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {quickActions.map(({ href, label, desc, icon: Icon, grad }) => (
              <Link
                key={href}
                href={href}
                className="card card-interactive p-4 flex items-center gap-4 group"
              >
                <div className={clsx('w-10 h-10 rounded-xl bg-gradient-to-br flex items-center justify-center shadow-md shrink-0', grad)}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[var(--color-text)]">{label}</p>
                  <p className="text-xs text-[var(--color-muted)] truncate">{desc}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--color-muted-2)] ml-auto group-hover:translate-x-0.5 transition-transform shrink-0" />
              </Link>
            ))}
          </div>
        </section>

        {/* ── Recent invoices ───────────────────────────────────────────── */}
        <section data-anim="fade-up" className="delay-3">
          <div className="flex items-center justify-between mb-3">
            <h2 className="section-heading mb-0">Recent Invoices</h2>
            <Link href="/history" className="text-xs text-[var(--color-brand)] font-semibold flex items-center gap-1 hover:gap-1.5 transition-all">
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!mounted || recent.length === 0 ? (
            <div className="card p-10 text-center">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 dark:from-indigo-900/30 dark:to-violet-900/30 mx-auto mb-4 flex items-center justify-center">
                <FileText className="w-7 h-7 text-indigo-400" />
              </div>
              <p className="font-semibold text-[var(--color-text-2)] mb-1">No invoices yet</p>
              <p className="text-sm text-[var(--color-muted)] mb-4">Create your first invoice to get started</p>
              <Link href="/create" className="btn btn-primary mx-auto">
                <PlusCircle className="w-4 h-4" /> Create Invoice
              </Link>
            </div>
          ) : (
            <div className="card divide-y divide-[var(--color-border)] overflow-hidden">
              {recent.map((inv, i) => {
                const color = TEMPLATE_COLORS.find(t => t.id === inv.templateColor) ?? TEMPLATE_COLORS[0];
                return (
                  <div
                    key={inv.id}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-[var(--color-bg-alt)] transition-colors group"
                    data-anim="fade-in"
                    style={{ animationDelay: `${0.15 + i * 0.05}s` }}
                  >
                    {/* Color dot */}
                    <div
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ background: color.gradient[0] }}
                    />
                    <span className="font-mono text-xs font-bold text-[var(--color-brand)] w-24 shrink-0 truncate">
                      #{inv.invoiceNumber}
                    </span>
                    <span className="text-sm font-medium text-[var(--color-text-2)] flex-1 truncate">
                      {inv.clientName}
                    </span>
                    <span className={clsx('badge shrink-0', STATUS_BADGE[inv.status])}>
                      {inv.status}
                    </span>
                    <span className="font-display font-bold text-sm text-[var(--color-text)] shrink-0">
                      {formatCurrency(inv.total, inv.currency)}
                    </span>
                    <Link
                      href={`/create?edit=${inv.id}`}
                      className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                    >
                      <ChevronRight className="w-4 h-4 text-[var(--color-muted)]" />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ── Ad banner bottom ──────────────────────────────────────────── */}
        <AdBanner slot="rectangle" />

        {/* ── Footer spacer for mobile ──────────────────────────────────── */}
        <div className="h-4" />
      </main>
    </div>
  );
}
