import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
    './hooks/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
        display: ['Clash Display', 'DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      colors: {
        brand: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          900: '#1e1b4b',
        },
        violet: {
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
        },
        amber: {
          400: '#fbbf24',
          500: '#f59e0b',
        },
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      boxShadow: {
        'soft':   '0 2px 20px 0 rgba(99,102,241,0.08)',
        'glow':   '0 0 30px 0 rgba(99,102,241,0.25)',
        'card':   '0 4px 24px 0 rgba(15,23,42,0.08)',
        'card-dark': '0 4px 24px 0 rgba(0,0,0,0.35)',
      },
      animation: {
        'fade-up':    'fadeUp 0.4s ease both',
        'fade-in':    'fadeIn 0.3s ease both',
        'slide-in':   'slideIn 0.35s ease both',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        fadeUp:  { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        fadeIn:  { from: { opacity: '0' }, to: { opacity: '1' } },
        slideIn: { from: { opacity: '0', transform: 'translateX(24px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a78bfa 100%)',
        'gradient-warm':  'linear-gradient(135deg, #f59e0b 0%, #ef4444 100%)',
        'gradient-cool':  'linear-gradient(135deg, #6366f1 0%, #06b6d4 100%)',
        'mesh-light': `
          radial-gradient(at 20% 20%, rgba(99,102,241,0.15) 0px, transparent 50%),
          radial-gradient(at 80% 80%, rgba(139,92,246,0.12) 0px, transparent 50%),
          radial-gradient(at 80% 20%, rgba(245,158,11,0.08) 0px, transparent 50%)
        `,
        'mesh-dark': `
          radial-gradient(at 20% 20%, rgba(99,102,241,0.25) 0px, transparent 50%),
          radial-gradient(at 80% 80%, rgba(139,92,246,0.2) 0px, transparent 50%),
          radial-gradient(at 80% 20%, rgba(245,158,11,0.12) 0px, transparent 50%)
        `,
      },
    },
  },
  plugins: [],
};

export default config;
