'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FileText, PlusCircle, Clock, Settings, Menu, X, Sun, Moon, Home, Sparkles } from 'lucide-react';
import clsx from 'clsx';
import { getProfile, saveProfile } from '@/lib/storage';

const NAV = [
  { href: '/',         label: 'Home',     icon: Home       },
  { href: '/create',   label: 'Create',   icon: PlusCircle },
  { href: '/history',  label: 'History',  icon: Clock      },
  { href: '/settings', label: 'Settings', icon: Settings   },
];

export default function Header() {
  const path     = usePathname();
  const [open,   setOpen]   = useState(false);
  const [dark,   setDark]   = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDark(document.documentElement.classList.contains('dark'));
  }, []);

  function toggleTheme() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    const p = getProfile();
    saveProfile({ ...p, theme: next ? 'dark' : 'light' });
  }

  return (
    <>
      {/* ── Top bar ─────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-[var(--color-border)] bg-[var(--color-surface)]/90 backdrop-blur-xl">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-purple-600 flex items-center justify-center shadow-md group-hover:shadow-indigo-500/40 transition-shadow">
              <FileText className="w-4 h-4 text-white" strokeWidth={2.5} />
            </span>
            <span className="font-display font-bold text-[15px] bg-gradient-to-r from-indigo-500 to-violet-600 bg-clip-text text-transparent hidden sm:inline">
              InvoicePro
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-0.5 flex-1 justify-center">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={clsx(
                  'flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-all',
                  path === href
                    ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-bg-alt)]'
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            {mounted && (
              <button
                onClick={toggleTheme}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--color-muted)] hover:bg-[var(--color-bg-alt)] hover:text-[var(--color-text)] transition-all"
                aria-label="Toggle theme"
              >
                {dark
                  ? <Sun className="w-4 h-4" />
                  : <Moon className="w-4 h-4" />
                }
              </button>
            )}
            <Link href="/create" className="hidden md:flex btn btn-primary py-1.5 px-3 text-[13px] gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              New Invoice
            </Link>
            <button
              onClick={() => setOpen(!open)}
              className="md:hidden w-8 h-8 rounded-lg flex items-center justify-center text-[var(--color-muted)] hover:bg-[var(--color-bg-alt)] transition-all"
              aria-label="Toggle menu"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile drawer ───────────────────────────────────────────────── */}
      {open && (
        <div className="md:hidden fixed inset-0 z-40 flex" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
          <div
            className="relative ml-auto w-64 h-full bg-[var(--color-surface)] shadow-2xl p-5 flex flex-col gap-1.5 animate-slide-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 mb-4 pb-4 border-b border-[var(--color-border)]">
              <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </span>
              <span className="font-display font-bold text-sm bg-gradient-to-r from-indigo-500 to-violet-600 bg-clip-text text-transparent">
                InvoicePro
              </span>
            </div>
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={clsx(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all',
                  path === href
                    ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25'
                    : 'text-[var(--color-text-2)] hover:bg-[var(--color-bg-alt)]'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            ))}
            <div className="mt-auto pt-4 border-t border-[var(--color-border)]">
              <Link href="/create" onClick={() => setOpen(false)} className="btn btn-primary w-full justify-center text-sm">
                <Sparkles className="w-4 h-4" />
                New Invoice
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ── Mobile bottom nav ───────────────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--color-surface)]/95 backdrop-blur-xl border-t border-[var(--color-border)] safe-bottom">
        <div className="flex">
          {NAV.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={clsx(
                'flex-1 flex flex-col items-center gap-1 py-2 text-[10px] font-semibold transition-all',
                path === href
                  ? 'text-indigo-500'
                  : 'text-[var(--color-muted)]'
              )}
            >
              <Icon className={clsx('w-5 h-5', path === href && 'drop-shadow-[0_0_6px_rgba(99,102,241,0.6)]')} />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
