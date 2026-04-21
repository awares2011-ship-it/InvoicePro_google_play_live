'use client';
import { useState, useEffect, useRef } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import {
  Settings, Building2, CreditCard, Palette, Moon, Sun, Save,
  Upload, X, Globe, Phone, Mail, MapPin, Hash, Landmark, Key
} from 'lucide-react';
import Header from '@/components/Header';
import AdBanner from '@/components/AdBanner';
import { getProfile, saveProfile } from '@/lib/storage';
import { sanitizeText, sanitizeNumber } from '@/utils/sanitize';
import { CURRENCIES, TEMPLATE_COLORS, type BusinessProfile } from '@/types';
import clsx from 'clsx';

function Section({ icon: Icon, title, children, gradient }: {
  icon: React.ElementType; title: string; children: React.ReactNode; gradient: string;
}) {
  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-center gap-2.5">
        <div className={clsx('w-7 h-7 rounded-lg bg-gradient-to-br flex items-center justify-center', gradient)}>
          <Icon className="w-3.5 h-3.5 text-white" />
        </div>
        <h3 className="font-display font-semibold text-[15px] text-[var(--color-text)]">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
    </div>
  );
}

export default function SettingsClient() {
  const [profile, setProfile]   = useState<BusinessProfile | null>(null);
  const [dark,    setDark]      = useState(false);
  const [saving,  setSaving]    = useState(false);
  const logoRef                 = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const p = getProfile();
    setProfile(p);
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  function set<K extends keyof BusinessProfile>(key: K, val: BusinessProfile[K]) {
    setProfile(prev => prev ? { ...prev, [key]: val } : prev);
  }

  function toggleDark() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    setProfile(prev => prev ? { ...prev, theme: next ? 'dark' : 'light' } : prev);
  }

  function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500_000) { toast.error('Logo must be under 500 KB'); return; }
    const reader = new FileReader();
    reader.onload = ev => set('logo', ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  function handleSave() {
    if (!profile) return;
    setSaving(true);
    try {
      saveProfile(profile);
      toast.success('Settings saved!');
    } catch {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    if (!confirm('Reset all settings to defaults?')) return;
    localStorage.removeItem('ip_profile_v2');
    const p = getProfile();
    setProfile(p);
    toast.success('Settings reset');
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <Toaster position="top-right" toastOptions={{ className: 'font-sans text-sm' }} />
      <Header />

      <main className="max-w-3xl mx-auto px-4 pt-6 space-y-5">

        {/* ── Page header ─────────────────────────────────────────────── */}
        <div className="flex items-center gap-3" data-anim="fade-up">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-500 to-slate-700 flex items-center justify-center shadow-md">
            <Settings className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-[var(--color-text)]">Settings</h1>
            <p className="text-xs text-[var(--color-muted)]">Your business profile & preferences</p>
          </div>
        </div>

        <AdBanner slot="banner" />

        {/* ── Appearance ──────────────────────────────────────────────── */}
        <Section icon={Palette} title="Appearance" gradient="from-violet-500 to-purple-600">
          {/* Dark mode toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--color-bg-alt)] border border-[var(--color-border)]">
            <div className="flex items-center gap-3">
              {dark ? <Moon className="w-5 h-5 text-indigo-400" /> : <Sun className="w-5 h-5 text-amber-500" />}
              <div>
                <p className="text-sm font-semibold text-[var(--color-text)]">Dark Mode</p>
                <p className="text-xs text-[var(--color-muted)]">{dark ? 'Currently dark' : 'Currently light'}</p>
              </div>
            </div>
            <button
              onClick={toggleDark}
              className={clsx(
                'relative w-11 h-6 rounded-full transition-colors',
                dark ? 'bg-indigo-500' : 'bg-[var(--color-border-2)]'
              )}
            >
              <span className={clsx(
                'absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform',
                dark ? 'translate-x-5' : 'translate-x-0'
              )} />
            </button>
          </div>

          {/* Accent color */}
          <div>
            <label className="label">Default PDF Color</label>
            <div className="flex flex-wrap gap-3 mt-1">
              {TEMPLATE_COLORS.map(tc => (
                <button
                  key={tc.id}
                  title={tc.label}
                  onClick={() => set('accentColor', tc.id)}
                  className={clsx('color-swatch', profile.accentColor === tc.id && 'active')}
                  style={{
                    background: `linear-gradient(135deg, ${tc.gradient[0]}, ${tc.gradient[1]})`,
                    outline: profile.accentColor === tc.id ? `3px solid ${tc.hex}` : 'none',
                    outlineOffset: '2px',
                  }}
                />
              ))}
            </div>
          </div>
        </Section>

        {/* ── Business profile ────────────────────────────────────────── */}
        <Section icon={Building2} title="Business Profile" gradient="from-indigo-500 to-violet-500">
          {/* Logo upload */}
          <div className="flex items-center gap-4">
            <div
              onClick={() => logoRef.current?.click()}
              className="w-16 h-16 rounded-2xl border-2 border-dashed border-[var(--color-border-2)] flex items-center justify-center cursor-pointer hover:border-indigo-400 transition-colors overflow-hidden bg-[var(--color-bg-alt)] shrink-0"
            >
              {profile.logo
                ? <img src={profile.logo} alt="Logo" className="w-full h-full object-contain" />
                : <Upload className="w-5 h-5 text-[var(--color-muted)]" />
              }
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-[var(--color-text)] mb-1">Company Logo</p>
              <p className="text-xs text-[var(--color-muted)] mb-2">PNG or JPG, max 500 KB. Appears on PDF invoices.</p>
              <div className="flex gap-2">
                <button onClick={() => logoRef.current?.click()} className="btn btn-secondary py-1.5 px-3 text-xs gap-1.5">
                  <Upload className="w-3 h-3" /> Upload
                </button>
                {profile.logo && (
                  <button onClick={() => set('logo', null)} className="btn btn-danger py-1.5 px-3 text-xs gap-1.5">
                    <X className="w-3 h-3" /> Remove
                  </button>
                )}
              </div>
            </div>
            <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Company Name">
              <input className="input text-sm" placeholder="Acme Technologies" value={profile.companyName}
                onChange={e => set('companyName', sanitizeText(e.target.value, 100))} />
            </Field>
            <Field label="Owner / Your Name">
              <input className="input text-sm" placeholder="John Doe" value={profile.ownerName}
                onChange={e => set('ownerName', sanitizeText(e.target.value, 100))} />
            </Field>
            <Field label="Email">
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-muted)]" />
                <input type="email" className="input text-sm pl-9" placeholder="you@company.com" value={profile.email}
                  onChange={e => set('email', sanitizeText(e.target.value, 200))} />
              </div>
            </Field>
            <Field label="Phone">
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-muted)]" />
                <input className="input text-sm pl-9" placeholder="+91 98765 43210" value={profile.phone}
                  onChange={e => set('phone', sanitizeText(e.target.value, 30))} />
              </div>
            </Field>
            <Field label="Address">
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-muted)]" />
                <input className="input text-sm pl-9" placeholder="123 Main St" value={profile.address}
                  onChange={e => set('address', sanitizeText(e.target.value, 200))} />
              </div>
            </Field>
            <Field label="City">
              <input className="input text-sm" placeholder="Mumbai" value={profile.city}
                onChange={e => set('city', sanitizeText(e.target.value, 50))} />
            </Field>
            <Field label="State">
              <input className="input text-sm" placeholder="Maharashtra" value={profile.state}
                onChange={e => set('state', sanitizeText(e.target.value, 50))} />
            </Field>
            <Field label="Country">
              <input className="input text-sm" placeholder="India" value={profile.country}
                onChange={e => set('country', sanitizeText(e.target.value, 50))} />
            </Field>
            <Field label="Website">
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[var(--color-muted)]" />
                <input className="input text-sm pl-9" placeholder="https://company.com" value={profile.website}
                  onChange={e => set('website', sanitizeText(e.target.value, 200))} />
              </div>
            </Field>
          </div>
        </Section>

        {/* ── Tax info ────────────────────────────────────────────────── */}
        <Section icon={Hash} title="GST & Tax Info" gradient="from-amber-500 to-orange-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="GSTIN">
              <input className="input text-sm font-mono uppercase" placeholder="22AAAAA0000A1Z5" value={profile.gstNumber}
                onChange={e => set('gstNumber', sanitizeText(e.target.value.toUpperCase(), 20))} />
            </Field>
            <Field label="PAN">
              <input className="input text-sm font-mono uppercase" placeholder="AAAPL1234C" value={profile.panNumber}
                onChange={e => set('panNumber', sanitizeText(e.target.value.toUpperCase(), 15))} />
            </Field>
            <Field label="Default Currency">
              <select className="select text-sm" value={profile.currency}
                onChange={e => set('currency', e.target.value)}>
                {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
              </select>
            </Field>
            <Field label="Default GST Rate (%)">
              <div className="flex gap-2 flex-wrap">
                {[0, 5, 12, 18, 28].map(r => (
                  <button
                    key={r}
                    onClick={() => set('defaultTaxRate', r)}
                    className={clsx(
                      'px-3 py-1.5 rounded-lg text-xs font-bold border transition-all',
                      profile.defaultTaxRate === r
                        ? 'bg-indigo-500 text-white border-indigo-500'
                        : 'border-[var(--color-border)] text-[var(--color-muted)] hover:border-indigo-400'
                    )}
                  >{r}%</button>
                ))}
              </div>
            </Field>
          </div>
        </Section>

        {/* ── Invoice numbering ────────────────────────────────────────── */}
        <Section icon={Key} title="Invoice Numbering" gradient="from-sky-500 to-cyan-500">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Prefix">
              <input className="input text-sm font-mono uppercase" placeholder="INV" value={profile.invoicePrefix}
                onChange={e => set('invoicePrefix', sanitizeText(e.target.value.toUpperCase(), 10))} />
            </Field>
            <Field label="Next Number">
              <input type="number" min={1} className="input text-sm" value={profile.invoiceCounter}
                onChange={e => set('invoiceCounter', sanitizeNumber(e.target.value, 1, 99999))} />
            </Field>
          </div>
          <p className="text-xs text-[var(--color-muted)]">
            Next invoice will be: <span className="font-mono font-bold text-[var(--color-brand)]">
              {profile.invoicePrefix || 'INV'}-{String(profile.invoiceCounter).padStart(4, '0')}
            </span>
          </p>
        </Section>

        {/* ── Bank details ─────────────────────────────────────────────── */}
        <Section icon={Landmark} title="Bank Details" gradient="from-emerald-500 to-teal-500">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Field label="Bank Name">
              <input className="input text-sm" placeholder="HDFC Bank" value={profile.bankName}
                onChange={e => set('bankName', sanitizeText(e.target.value, 100))} />
            </Field>
            <Field label="Account Number">
              <input className="input text-sm font-mono" placeholder="1234567890123" value={profile.accountNumber}
                onChange={e => set('accountNumber', sanitizeText(e.target.value, 30))} />
            </Field>
            <Field label="IFSC Code">
              <input className="input text-sm font-mono uppercase" placeholder="HDFC0001234" value={profile.ifscCode}
                onChange={e => set('ifscCode', sanitizeText(e.target.value.toUpperCase(), 15))} />
            </Field>
            <Field label="UPI ID">
              <input className="input text-sm" placeholder="you@upi" value={profile.upiId}
                onChange={e => set('upiId', sanitizeText(e.target.value, 50))} />
            </Field>
          </div>
        </Section>

        {/* ── Actions ─────────────────────────────────────────────────── */}
        <div className="flex items-center gap-3 flex-wrap pb-6">
          <button onClick={handleReset} className="btn btn-ghost text-sm">
            Reset to Defaults
          </button>
          <div className="flex-1" />
          <button onClick={handleSave} disabled={saving} className="btn btn-primary text-sm gap-2">
            {saving
              ? <><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> Saving…</>
              : <><Save className="w-4 h-4" /> Save Settings</>
            }
          </button>
        </div>

        <AdBanner slot="rectangle" />
        <div className="h-4" />
      </main>
    </div>
  );
}
