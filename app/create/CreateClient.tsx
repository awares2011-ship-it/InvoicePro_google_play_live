'use client';
import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  Plus, Trash2, Download, Save, ArrowLeft, Sparkles,
  User, FileText, Calculator, Palette, Send, RotateCcw
} from 'lucide-react';
import Link from 'next/link';
import { Toaster } from 'react-hot-toast';
import Header from '@/components/Header';
import AdBanner from '@/components/AdBanner';
import { getProfile, saveInvoice, generateInvoiceNumber, getInvoiceById } from '@/lib/storage';
import { generatePDF, generateUID, formatCurrency } from '@/lib/invoice';
import { sanitizeText, sanitizeNumber, checkRateLimit } from '@/utils/sanitize';
import { CURRENCIES, TEMPLATE_COLORS, type Invoice, type InvoiceItem } from '@/types';
import clsx from 'clsx';

// ── helpers ──────────────────────────────────────────────────────────────────
function newItem(): InvoiceItem {
  return { id: generateUID(), description: '', quantity: 1, price: 0, total: 0 };
}

function blankInvoice(invNum: string, currency: string, taxRate: number): Invoice {
  const today = new Date().toISOString().split('T')[0];
  const due   = new Date(Date.now() + 15 * 86_400_000).toISOString().split('T')[0];
  return {
    id: generateUID(), invoiceNumber: invNum, date: today, dueDate: due,
    status: 'draft', clientName: '', clientEmail: '', clientAddress: '',
    clientPhone: '', items: [newItem()], subtotal: 0, taxRate,
    taxAmount: 0, discount: 0, total: 0, currency, notes: '',
    templateColor: 'indigo', createdAt: '', updatedAt: '',
  };
}

// ── Section wrapper ───────────────────────────────────────────────────────────
function Section({ icon: Icon, title, children, gradient }: {
  icon: React.ElementType; title: string; children: React.ReactNode; gradient: string;
}) {
  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-center gap-2.5 mb-1">
        <div className={clsx('w-7 h-7 rounded-lg bg-gradient-to-br flex items-center justify-center', gradient)}>
          <Icon className="w-3.5 h-3.5 text-white" />
        </div>
        <h3 className="font-display font-semibold text-[15px] text-[var(--color-text)]">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {error && <p className="mt-1 text-xs text-[var(--color-danger)]">{error}</p>}
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function CreateClient() {
  const params = useSearchParams();
  const editId = params.get('edit');

  const [inv, setInv]               = useState<Invoice | null>(null);
  const [loading, setLoading]       = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [errors, setErrors]         = useState<Record<string, string>>({});
  const [saved, setSaved]           = useState(false);

  useEffect(() => {
    const profile = getProfile();
    if (editId) {
      const existing = getInvoiceById(editId);
      if (existing) { setInv(existing); return; }
    }
    setInv(blankInvoice(
      generateInvoiceNumber(),
      profile.currency || 'INR',
      profile.defaultTaxRate ?? 18
    ));
  }, [editId]);

  const recalc = useCallback((draft: Invoice): Invoice => {
    const items    = draft.items.map(it => ({
      ...it, total: parseFloat((it.quantity * it.price).toFixed(2))
    }));
    const subtotal = parseFloat(items.reduce((s, i) => s + i.total, 0).toFixed(2));
    const taxAmt   = parseFloat(((subtotal - draft.discount) * draft.taxRate / 100).toFixed(2));
    const total    = parseFloat((subtotal - draft.discount + taxAmt).toFixed(2));
    return { ...draft, items, subtotal, taxAmount: taxAmt, total };
  }, []);

  function setField<K extends keyof Invoice>(key: K, val: Invoice[K]) {
    setInv(prev => prev ? recalc({ ...prev, [key]: val }) : prev);
    if (errors[key]) setErrors(e => { const n = { ...e }; delete n[key as string]; return n; });
    setSaved(false);
  }

  function setItem(id: string, field: keyof InvoiceItem, raw: string) {
    setInv(prev => {
      if (!prev) return prev;
      const items = prev.items.map(it => {
        if (it.id !== id) return it;
        const val = field === 'description'
          ? sanitizeText(raw, 300)
          : sanitizeNumber(raw, 0, 9_999_999);
        return { ...it, [field]: val };
      });
      setSaved(false);
      return recalc({ ...prev, items });
    });
  }

  function addItem() {
    setInv(prev => prev ? { ...prev, items: [...prev.items, newItem()] } : prev);
  }

  function removeItem(id: string) {
    setInv(prev => {
      if (!prev || prev.items.length <= 1) { toast.error('Need at least one item'); return prev; }
      return recalc({ ...prev, items: prev.items.filter(i => i.id !== id) });
    });
  }

  function validate(): boolean {
    if (!inv) return false;
    const e: Record<string, string> = {};
    if (!inv.clientName.trim())                       e.clientName = 'Client name is required';
    if (inv.items.some(i => !i.description.trim()))   e.items = 'All items need a description';
    if (inv.items.some(i => i.price <= 0))            e.itemPrice = 'Item prices must be > 0';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSave(status: Invoice['status'] = 'draft') {
    if (!inv) return;
    if (!validate()) { toast.error('Please fix the errors'); return; }
    if (!checkRateLimit('save-invoice', 20)) { toast.error('Slow down — too many saves'); return; }
    setLoading(true);
    try {
      const toSave: Invoice = {
        ...inv, status,
        clientName:    sanitizeText(inv.clientName, 200),
        clientEmail:   sanitizeText(inv.clientEmail, 200),
        clientAddress: sanitizeText(inv.clientAddress, 500),
        notes:         sanitizeText(inv.notes, 1000),
      };
      const ok = saveInvoice(toSave);
      if (ok) {
        setSaved(true);
        toast.success(status === 'sent' ? 'Invoice marked as Sent!' : 'Invoice saved!');
      } else {
        toast.error('Failed to save — localStorage may be full');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handlePDF() {
    if (!inv) return;
    if (!validate()) { toast.error('Please fix the errors first'); return; }
    setPdfLoading(true);
    const tid = toast.loading('Generating PDF…');
    try {
      const profile = getProfile();
      await generatePDF(inv, profile);
      toast.success('PDF downloaded!', { id: tid });
      // Auto-save after PDF
      if (!saved) handleSave(inv.status);
    } catch (err) {
      console.error(err);
      toast.error('PDF generation failed', { id: tid });
    } finally {
      setPdfLoading(false);
    }
  }

  function handleReset() {
    if (!confirm('Reset this invoice? All data will be cleared.')) return;
    const profile = getProfile();
    setInv(blankInvoice(generateInvoiceNumber(), profile.currency || 'INR', profile.defaultTaxRate ?? 18));
    setErrors({});
    setSaved(false);
    toast.success('Invoice reset');
  }

  if (!inv) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const sym = CURRENCIES.find(c => c.code === inv.currency)?.symbol ?? '₹';

  return (
    <div className="min-h-screen pb-28 md:pb-12">
      <Toaster position="top-right" toastOptions={{ className: 'font-sans text-sm' }} />
      <Header />

      <main className="max-w-4xl mx-auto px-4 pt-6 space-y-5">

        {/* ── Page header ─────────────────────────────────────────────── */}
        <div className="flex items-center gap-3" data-anim="fade-up">
          <Link href="/" className="btn btn-ghost p-2">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="flex-1">
            <h1 className="font-display font-bold text-xl text-[var(--color-text)]">
              {editId ? 'Edit Invoice' : 'New Invoice'}
            </h1>
            <p className="text-xs text-[var(--color-muted)]">
              #{inv.invoiceNumber}
            </p>
          </div>
          {saved && (
            <span className="badge badge-paid text-[11px] px-3 py-1.5">
              ✓ Saved
            </span>
          )}
        </div>

        {/* ── Ad banner ───────────────────────────────────────────────── */}
        <AdBanner slot="banner" />

        {/* ── Invoice meta ────────────────────────────────────────────── */}
        <Section icon={FileText} title="Invoice Details" gradient="from-indigo-500 to-violet-500">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Field label="Invoice #">
              <input
                className="input font-mono"
                value={inv.invoiceNumber}
                onChange={e => setField('invoiceNumber', sanitizeText(e.target.value, 30))}
              />
            </Field>
            <Field label="Currency">
              <select
                className="select"
                value={inv.currency}
                onChange={e => setField('currency', e.target.value)}
              >
                {CURRENCIES.map(c => (
                  <option key={c.code} value={c.code}>{c.code} — {c.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Invoice Date">
              <input
                type="date"
                className="input"
                value={inv.date}
                onChange={e => setField('date', e.target.value)}
              />
            </Field>
            <Field label="Due Date">
              <input
                type="date"
                className="input"
                value={inv.dueDate}
                onChange={e => setField('dueDate', e.target.value)}
              />
            </Field>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <Field label="Status">
              <select
                className="select"
                value={inv.status}
                onChange={e => setField('status', e.target.value as Invoice['status'])}
              >
                <option value="draft">Draft</option>
                <option value="sent">Sent</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
              </select>
            </Field>
          </div>
        </Section>

        {/* ── Client details ──────────────────────────────────────────── */}
        <Section icon={User} title="Client Details" gradient="from-violet-500 to-purple-600">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Client / Company Name" error={errors.clientName}>
              <input
                className={clsx('input', errors.clientName && 'input-error')}
                placeholder="Acme Corp"
                value={inv.clientName}
                onChange={e => setField('clientName', e.target.value)}
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                className="input"
                placeholder="billing@acme.com"
                value={inv.clientEmail}
                onChange={e => setField('clientEmail', e.target.value)}
              />
            </Field>
            <Field label="Phone">
              <input
                className="input"
                placeholder="+91 98765 43210"
                value={inv.clientPhone}
                onChange={e => setField('clientPhone', e.target.value)}
              />
            </Field>
            <Field label="Address">
              <input
                className="input"
                placeholder="123 Main St, City"
                value={inv.clientAddress}
                onChange={e => setField('clientAddress', e.target.value)}
              />
            </Field>
          </div>
        </Section>

        {/* ── Line items ──────────────────────────────────────────────── */}
        <Section icon={Calculator} title="Line Items" gradient="from-amber-500 to-orange-500">
          {/* Header row (desktop) */}
          <div className="hidden md:grid grid-cols-[1fr_80px_100px_90px_28px] gap-2 text-[10px] font-bold text-[var(--color-muted)] uppercase tracking-wider px-1">
            <span>Description</span>
            <span className="text-center">Qty</span>
            <span className="text-right">Rate ({sym})</span>
            <span className="text-right">Total</span>
            <span />
          </div>

          {errors.items && (
            <p className="text-xs text-[var(--color-danger)] -mt-2">{errors.items}</p>
          )}
          {errors.itemPrice && (
            <p className="text-xs text-[var(--color-danger)]">{errors.itemPrice}</p>
          )}

          <div className="space-y-2.5">
            {inv.items.map((item, idx) => (
              <div
                key={item.id}
                className="grid grid-cols-1 md:grid-cols-[1fr_80px_100px_90px_28px] gap-2 p-3 md:p-0 rounded-xl md:rounded-none bg-[var(--color-bg-alt)] md:bg-transparent"
              >
                {/* Mobile label */}
                <div className="md:hidden flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-[var(--color-muted)]">Item {idx + 1}</span>
                  {inv.items.length > 1 && (
                    <button onClick={() => removeItem(item.id)} className="text-[var(--color-danger)] hover:opacity-80 p-1">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <input
                  className="input text-sm"
                  placeholder="Description"
                  value={item.description}
                  onChange={e => setItem(item.id, 'description', e.target.value)}
                />
                <input
                  type="number"
                  min={1}
                  className="input text-sm text-center"
                  placeholder="1"
                  value={item.quantity}
                  onChange={e => setItem(item.id, 'quantity', e.target.value)}
                />
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  className="input text-sm text-right"
                  placeholder="0.00"
                  value={item.price}
                  onChange={e => setItem(item.id, 'price', e.target.value)}
                />
                <div className="input bg-[var(--color-bg-alt)] text-sm text-right font-semibold text-[var(--color-brand)] pointer-events-none select-none">
                  {sym}{item.total.toFixed(2)}
                </div>
                {/* Desktop delete */}
                {inv.items.length > 1 ? (
                  <button
                    onClick={() => removeItem(item.id)}
                    className="hidden md:flex items-center justify-center w-7 h-9 rounded-lg text-[var(--color-muted)] hover:text-[var(--color-danger)] hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <div className="hidden md:block" />
                )}
              </div>
            ))}
          </div>

          <button
            onClick={addItem}
            className="btn btn-secondary w-full mt-2 text-sm border-dashed"
          >
            <Plus className="w-4 h-4" />
            Add Line Item
          </button>
        </Section>

        {/* ── Totals & tax ────────────────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Tax / discount */}
          <Section icon={Calculator} title="Tax & Discount" gradient="from-sky-500 to-cyan-500">
            <div className="space-y-3">
              <Field label={`GST Rate (%)`}>
                <div className="flex gap-2 flex-wrap">
                  {[0, 5, 12, 18, 28].map(r => (
                    <button
                      key={r}
                      onClick={() => setField('taxRate', r)}
                      className={clsx(
                        'px-3 py-1.5 rounded-lg text-xs font-bold border transition-all',
                        inv.taxRate === r
                          ? 'bg-indigo-500 text-white border-indigo-500 shadow-md shadow-indigo-500/25'
                          : 'border-[var(--color-border)] text-[var(--color-muted)] hover:border-indigo-400 hover:text-indigo-500'
                      )}
                    >
                      {r}%
                    </button>
                  ))}
                  <input
                    type="number"
                    min={0}
                    max={100}
                    className="input w-20 text-sm text-center"
                    placeholder="Custom"
                    value={inv.taxRate}
                    onChange={e => setField('taxRate', sanitizeNumber(e.target.value, 0, 100))}
                  />
                </div>
              </Field>
              <Field label={`Discount (${sym})`}>
                <input
                  type="number"
                  min={0}
                  step="0.01"
                  className="input text-sm"
                  placeholder="0.00"
                  value={inv.discount}
                  onChange={e => setField('discount', sanitizeNumber(e.target.value, 0, 9_999_999))}
                />
              </Field>
            </div>
          </Section>

          {/* Totals summary */}
          <div className="card p-5 flex flex-col justify-between">
            <h3 className="font-display font-semibold text-[15px] text-[var(--color-text)] mb-4">Summary</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-[var(--color-muted)]">
                <span>Subtotal</span>
                <span className="font-semibold text-[var(--color-text)]">{sym}{inv.subtotal.toFixed(2)}</span>
              </div>
              {inv.discount > 0 && (
                <div className="flex justify-between text-[var(--color-muted)]">
                  <span>Discount</span>
                  <span className="font-semibold text-rose-500">−{sym}{inv.discount.toFixed(2)}</span>
                </div>
              )}
              {inv.taxRate > 0 && (
                <div className="flex justify-between text-[var(--color-muted)]">
                  <span>GST ({inv.taxRate}%)</span>
                  <span className="font-semibold text-[var(--color-text)]">{sym}{inv.taxAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="h-px bg-[var(--color-border)] my-1" />
              <div className="flex justify-between items-center">
                <span className="font-display font-bold text-base text-[var(--color-text)]">Total</span>
                <span className="font-display font-bold text-xl bg-gradient-to-r from-indigo-500 to-violet-600 bg-clip-text text-transparent">
                  {sym}{inv.total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Notes + Template color ───────────────────────────────────── */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Section icon={FileText} title="Notes" gradient="from-emerald-500 to-teal-500">
            <textarea
              className="textarea text-sm"
              rows={4}
              placeholder="Payment terms, thank-you note, bank details…"
              value={inv.notes}
              onChange={e => setField('notes', e.target.value)}
            />
          </Section>

          <Section icon={Palette} title="PDF Color Theme" gradient="from-pink-500 to-rose-500">
            <div className="flex flex-wrap gap-3 mt-1">
              {TEMPLATE_COLORS.map(tc => (
                <button
                  key={tc.id}
                  title={tc.label}
                  onClick={() => setField('templateColor', tc.id)}
                  className={clsx('color-swatch', inv.templateColor === tc.id && 'active')}
                  style={{
                    background: `linear-gradient(135deg, ${tc.gradient[0]}, ${tc.gradient[1]})`,
                    outline: inv.templateColor === tc.id ? `3px solid ${tc.hex}` : 'none',
                    outlineOffset: '2px',
                  }}
                />
              ))}
            </div>
            <p className="text-xs text-[var(--color-muted)] mt-2">
              Selected: <span className="font-semibold capitalize">{inv.templateColor}</span>
            </p>
          </Section>
        </div>

        {/* ── Action bar ──────────────────────────────────────────────── */}
        <div className="card p-4 flex flex-wrap items-center gap-3 sticky bottom-20 md:bottom-4 z-30 shadow-lg">
          <button onClick={handleReset} className="btn btn-ghost text-sm gap-2">
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <div className="flex-1 hidden md:block" />
          <button
            onClick={() => handleSave('draft')}
            disabled={loading}
            className="btn btn-secondary text-sm gap-2"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Saving…' : 'Save Draft'}
          </button>
          <button
            onClick={() => handleSave('sent')}
            disabled={loading}
            className="btn btn-secondary text-sm gap-2"
          >
            <Send className="w-4 h-4" />
            Mark Sent
          </button>
          <button
            onClick={handlePDF}
            disabled={pdfLoading}
            className="btn btn-primary text-sm gap-2"
          >
            {pdfLoading
              ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Generating…</>
              : <><Download className="w-4 h-4" /> Download PDF</>
            }
          </button>
        </div>

        <div className="h-2" />
      </main>
    </div>
  );
}
