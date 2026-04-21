'use client';
import { useEffect, useState } from 'react';
import { getProfile, saveProfile } from '@/lib/storage';

export function useTheme() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const profile = getProfile();
    const prefersDark = profile.theme === 'dark' ||
      (profile.theme === undefined && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDark(prefersDark);
    document.documentElement.classList.toggle('dark', prefersDark);
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    const p = getProfile();
    saveProfile({ ...p, theme: next ? 'dark' : 'light' });
  };

  return { dark, toggle, mounted };
}
