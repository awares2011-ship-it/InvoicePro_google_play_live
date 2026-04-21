# InvoicePro v2.0 — Smart Invoice Generator

A production-ready, fully offline PWA invoice generator built with **Next.js 14**, **Tailwind CSS**, and **jsPDF**.

## ✨ Features

- **Multi-color PDF templates** — 8 gradient color themes (Indigo, Violet, Rose, Amber, Emerald, Sky, Slate, Orange)
- **Professional PDF layout** — gradient header, client/business cards, itemized table, GST totals, bank details, footer
- **Light & Dark mode** — automatic or manual toggle, saved to localStorage
- **PWA / Offline** — installable on Android & iOS, works without internet
- **AdSense / AdMob ready** — drop in your ad unit IDs via `.env.local`
- **No backend** — all data stored in `localStorage`, static export compatible
- **Firebase Hosting** — ships to `/out`, deploy with `firebase deploy`
- **8 currencies** — INR, USD, EUR, GBP, AED, SGD, CAD, AUD
- **GST presets** — 0%, 5%, 12%, 18%, 28% quick-select + custom
- **Invoice numbering** — configurable prefix + auto-increment

---

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Build for production
npm run build

# 4. Preview the /out folder
npx serve out
```

---

## 📦 Deploy to Firebase

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Update .firebaserc with your project ID
# Then deploy:
firebase deploy --only hosting
```

---

## 📱 AdMob Setup (Android / iOS)

### Web (AdSense)
1. Create an AdSense account at https://www.google.com/adsense/
2. Copy your publisher ID and ad slot IDs
3. Create `.env.local`:
   ```
   NEXT_PUBLIC_ADSENSE_CLIENT=ca-pub-XXXXXXXXXXXXXXXX
   NEXT_PUBLIC_ADSENSE_SLOT=1234567890
   ```
4. Add the AdSense script to `app/layout.tsx` `<head>`:
   ```html
   <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-XXXXX" crossorigin="anonymous"></script>
   ```

### Android (AdMob via TWA or Capacitor)
1. Publish to Play Store as a **Trusted Web Activity (TWA)** using [Bubblewrap](https://github.com/GoogleChromeLabs/bubblewrap)
2. Or wrap with **Capacitor**: `npx cap init && npx cap add android`
3. Install `@capacitor-community/admob`: `npm install @capacitor-community/admob`
4. Configure in `capacitor.config.ts` with your AdMob App ID
5. The `AdBanner` component includes `data-admob-slot` attributes for the native bridge

### iOS (AdMob via Capacitor)
Same as Android — Capacitor handles both platforms.

---

## 🎨 Customization

### PDF Color Themes
Edit `TEMPLATE_COLORS` in `types/index.ts` to add or change themes.

### Currencies
Edit `CURRENCIES` in `types/index.ts`.

### Business Profile
Settings page → fill in company name, GSTIN, logo, bank details. All saved locally.

---

## 📁 Project Structure

```
app/
  layout.tsx          # Root layout with font imports + SW registration
  page.tsx            # Dashboard
  DashboardClient.tsx # Dashboard UI (stats, quick actions, recent invoices)
  globals.css         # Design system: CSS vars, components, animations
  create/             # Invoice create/edit form
  history/            # Invoice list with search & filter
  settings/           # Business profile + dark mode + colors
  privacy/            # Privacy policy
  about/              # About page
  contact/            # Contact form (mailto)

components/
  Header.tsx          # Top nav + mobile bottom nav + hamburger drawer
  AdBanner.tsx        # AdSense/AdMob ad unit with placeholder
  InvoiceCard.tsx     # Invoice list card
  Button.tsx          # Reusable button component

lib/
  invoice.ts          # PDF generation (jsPDF + jspdf-autotable)
  storage.ts          # localStorage CRUD for invoices + profile

hooks/
  useTheme.ts         # Dark mode hook

types/
  index.ts            # TypeScript types + constants

utils/
  sanitize.ts         # Input sanitization + rate limiting

public/
  manifest.json       # PWA manifest
  sw.js               # Service worker (network-first + offline fallback)
  offline.html        # Beautiful offline page
  icons/              # PWA icons (72→512)
```

---

## 🔒 Security

- All user input is sanitized via `utils/sanitize.ts`
- Rate limiting on save actions (20/minute)
- No XSS vectors — no `dangerouslySetInnerHTML` with user data
- CSP-compatible (no inline eval)
- No external data transmission

---

## 📄 License

MIT © 2025 InvoicePro. Free to use and modify.
