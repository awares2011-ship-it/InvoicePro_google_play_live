export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
  total: number;
}

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  date: string;
  dueDate: string;
  status: InvoiceStatus;
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  clientPhone: string;
  items: InvoiceItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  total: number;
  currency: string;
  notes: string;
  templateColor: string;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessProfile {
  companyName: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
  gstNumber: string;
  panNumber: string;
  website: string;
  logo: string | null;
  currency: string;
  defaultTaxRate: number;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  upiId: string;
  invoicePrefix: string;
  invoiceCounter: number;
  theme: 'light' | 'dark';
  accentColor: string;
}

export type Currency = { code: string; symbol: string; name: string };

export const CURRENCIES: Currency[] = [
  { code: 'INR', symbol: '₹',   name: 'Indian Rupee' },
  { code: 'USD', symbol: '$',   name: 'US Dollar' },
  { code: 'EUR', symbol: '€',   name: 'Euro' },
  { code: 'GBP', symbol: '£',   name: 'British Pound' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SGD', symbol: 'S$',  name: 'Singapore Dollar' },
  { code: 'CAD', symbol: 'C$',  name: 'Canadian Dollar' },
  { code: 'AUD', symbol: 'A$',  name: 'Australian Dollar' },
];

export const TEMPLATE_COLORS = [
  { id: 'indigo',  label: 'Indigo',  hex: '#6366f1', gradient: ['#6366f1','#4f46e5'] },
  { id: 'violet',  label: 'Violet',  hex: '#8b5cf6', gradient: ['#8b5cf6','#7c3aed'] },
  { id: 'rose',    label: 'Rose',    hex: '#f43f5e', gradient: ['#f43f5e','#e11d48'] },
  { id: 'amber',   label: 'Amber',   hex: '#f59e0b', gradient: ['#f59e0b','#d97706'] },
  { id: 'emerald', label: 'Emerald', hex: '#10b981', gradient: ['#10b981','#059669'] },
  { id: 'sky',     label: 'Sky',     hex: '#0ea5e9', gradient: ['#0ea5e9','#0284c7'] },
  { id: 'slate',   label: 'Slate',   hex: '#475569', gradient: ['#475569','#334155'] },
  { id: 'orange',  label: 'Orange',  hex: '#f97316', gradient: ['#f97316','#ea580c'] },
];
