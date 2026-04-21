
'use client';
import { useState } from 'react';
import Header from '@/components/Header';
import Link from 'next/link';
import { ArrowLeft, Mail, MessageSquare, Send } from 'lucide-react';
import toast, { Toaster } from 'react-hot-toast';

export default function ContactPage() {
  const [form, setForm]   = useState({ name: '', email: '', message: '' });
  const [sent, setSent]   = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in all fields');
      return;
    }

    const subject = encodeURIComponent(`InvoicePro Feedback from ${form.name}`);
    const body    = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`
    );

    // ✅ Primary email (your main support email)
    const mailtoLink = `mailto:Breakouttradeapp@gmail.com?subject=${subject}&body=${body}`;

    // ✅ Fallback for better compatibility
    window.location.href = mailtoLink;

    setSent(true);
    toast.success('Thank you for your feedback!');
  }

  return (
    <div className="min-h-screen pb-24 md:pb-10">
      <Toaster position="top-right" />
      <Header />
      <main className="max-w-xl mx-auto px-4 pt-8 space-y-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="btn btn-ghost p-2"><ArrowLeft className="w-4 h-4" /></Link>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <h1 className="font-display font-bold text-2xl text-[var(--color-text)]">Contact Us</h1>
        </div>

        {sent ? (
          <div className="card p-10 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
              <Send className="w-6 h-6 text-emerald-500" />
            </div>
            <h2 className="font-display font-bold text-lg text-[var(--color-text)] mb-2">Message Sent!</h2>
            <p className="text-sm text-[var(--color-muted)] mb-5">
              Your email client should have opened. We'll get back to you within 24–48 hours.
            </p>
            <button onClick={() => setSent(false)} className="btn btn-secondary mx-auto">Send Another</button>
          </div>
        ) : (
          <div className="card p-6">
            <p className="text-sm text-[var(--color-muted)] mb-5">
              Have a question, bug report, or feature request? We'd love to hear from you.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Your Name</label>
                <input className="input text-sm" placeholder="John Doe"
                  value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              </div>

              <div>
                <label className="label">Email</label>
                <input type="email" className="input text-sm" placeholder="you@email.com"
                  value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              </div>

              <div>
                <label className="label">Message</label>
                <textarea className="textarea text-sm" rows={5} placeholder="Tell us what you think…"
                  value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} />
              </div>

              <button type="submit" className="btn btn-primary w-full gap-2">
                <Mail className="w-4 h-4" /> Send Message
              </button>
            </form>

            {/* ✅ Added Direct Contact Info */}
            <div className="mt-6 text-center text-sm text-[var(--color-muted)]">
              <p>
                Or contact us directly at:
              </p>
              <p className="font-medium text-[var(--color-text)]">
                Breakouttradeapp@gmail.com
              </p>
              <p className="mt-2">
                We typically respond within 24–48 hours.
              </p>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}

