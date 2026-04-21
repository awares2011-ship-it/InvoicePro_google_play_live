import type { Invoice, BusinessProfile } from '@/types';

const INVOICES_KEY  = 'ip_invoices_v2';
const PROFILE_KEY   = 'ip_profile_v2';

// ── Default profile ───────────────────────────────────────────────────────────
const DEFAULT_PROFILE: BusinessProfile = {
  companyName: '',
  ownerName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  country: 'India',
  zipCode: '',
  gstNumber: '',
  panNumber: '',
  website: '',
  logo: null,
  currency: 'INR',
  defaultTaxRate: 18,
  bankName: '',
  accountNumber: '',
  ifscCode: '',
  upiId: '',
  invoicePrefix: 'INV',
  invoiceCounter: 1,
  theme: 'light',
  accentColor: 'indigo',
};

function safe<T>(fn: () => T, fallback: T): T {
  try { return fn(); } catch { return fallback; }
}

// ── Profile ───────────────────────────────────────────────────────────────────
export function getProfile(): BusinessProfile {
  if (typeof window === 'undefined') return { ...DEFAULT_PROFILE };
  return safe(() => {
    const raw = localStorage.getItem(PROFILE_KEY);
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : { ...DEFAULT_PROFILE };
  }, { ...DEFAULT_PROFILE });
}

export function saveProfile(p: BusinessProfile): void {
  if (typeof window === 'undefined') return;
  safe(() => localStorage.setItem(PROFILE_KEY, JSON.stringify(p)), undefined);
}

// ── Invoices ──────────────────────────────────────────────────────────────────
export function getInvoices(): Invoice[] {
  if (typeof window === 'undefined') return [];
  return safe(() => {
    const raw = localStorage.getItem(INVOICES_KEY);
    return raw ? (JSON.parse(raw) as Invoice[]) : [];
  }, []);
}

export function getInvoiceById(id: string): Invoice | null {
  return getInvoices().find(i => i.id === id) ?? null;
}

export function saveInvoice(inv: Invoice): boolean {
  return safe(() => {
    const list = getInvoices();
    const idx  = list.findIndex(i => i.id === inv.id);
    const now  = new Date().toISOString();
    if (idx >= 0) {
      list[idx] = { ...inv, updatedAt: now };
    } else {
      list.unshift({ ...inv, createdAt: now, updatedAt: now });
    }
    localStorage.setItem(INVOICES_KEY, JSON.stringify(list));
    return true;
  }, false);
}

export function deleteInvoice(id: string): void {
  safe(() => {
    const list = getInvoices().filter(i => i.id !== id);
    localStorage.setItem(INVOICES_KEY, JSON.stringify(list));
  }, undefined);
}

export function generateInvoiceNumber(): string {
  const p = getProfile();
  const num = String(p.invoiceCounter).padStart(4, '0');
  const result = `${p.invoicePrefix || 'INV'}-${num}`;
  saveProfile({ ...p, invoiceCounter: p.invoiceCounter + 1 });
  return result;
}

// ── Stats ─────────────────────────────────────────────────────────────────────
export function getStats() {
  const invoices = getInvoices();
  const total        = invoices.reduce((s, i) => s + i.total, 0);
  const paid         = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0);
  const pending      = invoices.filter(i => i.status === 'sent').reduce((s, i) => s + i.total, 0);
  const overdue      = invoices.filter(i => i.status === 'overdue').reduce((s, i) => s + i.total, 0);
  return {
    total, paid, pending, overdue,
    count:        invoices.length,
    paidCount:    invoices.filter(i => i.status === 'paid').length,
    pendingCount: invoices.filter(i => i.status === 'sent').length,
    overdueCount: invoices.filter(i => i.status === 'overdue').length,
    draftCount:   invoices.filter(i => i.status === 'draft').length,
  };
}
