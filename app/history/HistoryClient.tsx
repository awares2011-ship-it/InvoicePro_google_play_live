'use client';
import { useEffect, useState, useMemo } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import { Search, Filter, Clock, Download, Trash2, PlusCircle, SortAsc, SortDesc } from 'lucide-react';
import Link from 'next/link';
import Header from '@/components/Header';
import AdBanner from '@/components/AdBanner';
import InvoiceCard from '@/components/InvoiceCard';
import { getInvoices, deleteInvoice, getProfile } from '@/lib/storage';
import { generatePDF } from '@/lib/invoice';
import { type Invoice, type InvoiceStatus } from '@/types';
import clsx from 'clsx';

const STATUSES: { value: string; label: string }[] = [
  { value: 'all',     label: 'All'     },
  { value: 'draft',   label: 'Draft'   },
  { value: 'sent',    label: 'Sent'    },
  { value: 'paid',    label: 'Paid'    },
  { value: 'overdue', label: 'Overdue' },
];

export default function HistoryClient() {
  const [invoices, setInvoices]     = useState<Invoice[]>([]);
  const [search, setSearch]         = useState('');
  const [filter, setFilter]         = useState('all');
  const [sort, setSort]             = useState<'desc' | 'asc'>('desc');
  const [mounted, setMounted]       = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    setInvoices(getInvoices());
  }, []);

  async function handleDownload(invoice: Invoice) {
    setDownloading(invoice.id);
    const tid = toast.loading('Generating PDF…');
    try {
      const profile = getProfile();
      await generatePDF(invoice, profile);
      toast.success('PDF downloaded!', { id: tid });
    } catch {
      toast.error('PDF generation failed', { id: tid });
    } finally {
      setDownloading(null);
    }
  }

  function handleDelete(id: string) {
    deleteInvoice(id);
    setInvoices(prev => prev.filter(i => i.id !== id));
    toast.success('Invoice deleted');
  }

  const filtered = useMemo(() => {
    let list = [...invoices];
    if (filter !== 'all') list = list.filter(i => i.status === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(i =>
        i.clientName.toLowerCase().includes(q) ||
        i.invoiceNumber.toLowerCase().includes(q) ||
        i.clientEmail.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      const ta = new Date(a.createdAt || a.date).getTime();
      const tb = new Date(b.createdAt || b.date).getTime();
      return sort === 'desc' ? tb - ta : ta - tb;
    });
    return list;
  }, [invoices, filter, search, sort]);

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <Toaster position="top-right" toastOptions={{ className: 'font-sans text-sm' }} />
      <Header />

      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-5">

        {/* ── Page header ─────────────────────────────────────────────── */}
        <div className="flex items-center justify-between gap-3" data-anim="fade-up">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md">
              <Clock className="w-4.5 h-4.5 text-white w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-[var(--color-text)]">Invoice History</h1>
              <p className="text-xs text-[var(--color-muted)]">{mounted ? `${invoices.length} total` : '…'}</p>
            </div>
          </div>
          <Link href="/create" className="btn btn-primary text-sm gap-2">
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">New Invoice</span>
          </Link>
        </div>

        {/* ── Ad banner ───────────────────────────────────────────────── */}
        <AdBanner slot="banner" />

        {/* ── Search & filters ────────────────────────────────────────── */}
        <div className="card p-3 flex flex-col sm:flex-row gap-3" data-anim="fade-up">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-muted)]" />
            <input
              className="input pl-9 text-sm"
              placeholder="Search by client, invoice #…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {STATUSES.map(s => (
              <button
                key={s.value}
                onClick={() => setFilter(s.value)}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all',
                  filter === s.value
                    ? 'bg-indigo-500 text-white border-indigo-500 shadow-sm shadow-indigo-500/25'
                    : 'border-[var(--color-border)] text-[var(--color-muted)] hover:border-indigo-400 hover:text-indigo-500'
                )}
              >
                {s.label}
              </button>
            ))}
            <button
              onClick={() => setSort(s => s === 'desc' ? 'asc' : 'desc')}
              className="btn btn-ghost p-2 ml-1"
              title="Toggle sort"
            >
              {sort === 'desc'
                ? <SortDesc className="w-4 h-4" />
                : <SortAsc className="w-4 h-4" />
              }
            </button>
          </div>
        </div>

        {/* ── List ────────────────────────────────────────────────────── */}
        {!mounted ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="card p-12 text-center" data-anim="fade-in">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-100 to-violet-100 dark:from-indigo-900/30 dark:to-violet-900/30 mx-auto mb-4 flex items-center justify-center">
              <Clock className="w-8 h-8 text-indigo-400" />
            </div>
            <p className="font-semibold text-[var(--color-text-2)] mb-1">
              {search || filter !== 'all' ? 'No matching invoices' : 'No invoices yet'}
            </p>
            <p className="text-sm text-[var(--color-muted)] mb-5">
              {search || filter !== 'all'
                ? 'Try a different search or filter'
                : 'Create your first invoice to get started'
              }
            </p>
            {!search && filter === 'all' && (
              <Link href="/create" className="btn btn-primary mx-auto">
                <PlusCircle className="w-4 h-4" /> Create Invoice
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map((inv, i) => (
              <div key={inv.id} data-anim="fade-up" style={{ animationDelay: `${i * 0.04}s` }}>
                <InvoiceCard
                  invoice={inv}
                  onDelete={handleDelete}
                  onDownload={handleDownload}
                />
              </div>
            ))}
          </div>
        )}

        {/* ── Ad banner bottom ──────────────────────────────────────────── */}
        {filtered.length > 4 && <AdBanner slot="rectangle" />}

        <div className="h-4" />
      </main>
    </div>
  );
}
