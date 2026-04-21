'use client';
import { useEffect, useRef } from 'react';

interface AdBannerProps {
  slot?: 'banner' | 'rectangle' | 'interstitial';
  adClient?: string;
  adSlot?: string;
  className?: string;
}

/**
 * AdBanner — Production-ready AdSense / AdMob component.
 *
 * Web (AdSense):
 *   Set NEXT_PUBLIC_ADSENSE_CLIENT = "ca-pub-XXXXXXXXXXXXXXXX"
 *   Set adSlot per placement.
 *
 * Android (AdMob via TWA / Capacitor):
 *   Handled natively in the wrapper. This component renders a
 *   placeholder div that the native bridge can target.
 *
 * iOS (AdMob via Capacitor):
 *   Same as Android — native bridge replaces this div.
 */
export default function AdBanner({
  slot = 'banner',
  adClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT ?? '',
  adSlot = process.env.NEXT_PUBLIC_ADSENSE_SLOT ?? '',
  className = '',
}: AdBannerProps) {
  const ref = useRef<HTMLDivElement>(null);

  const dimensions = {
    banner:       { h: 60,  label: '728×90 Banner' },
    rectangle:    { h: 140, label: '300×250 Rectangle' },
    interstitial: { h: 200, label: '320×480 Interstitial' },
  }[slot];

  useEffect(() => {
    // Only run AdSense init when real ad credentials are present
    if (!adClient || !adSlot) return;
    try {
      // @ts-ignore
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.warn('[AdBanner] adsbygoogle push failed:', e);
    }
  }, [adClient, adSlot]);

  // ── Real AdSense unit ────────────────────────────────────────────────────
  if (adClient && adSlot) {
    return (
      <div
        ref={ref}
        data-admob-slot={slot}
        className={`w-full overflow-hidden rounded-xl ${className}`}
        style={{ minHeight: dimensions.h }}
        aria-label="Advertisement"
      >
        {/* AdSense ins tag — active when credentials are set */}
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', height: dimensions.h }}
          data-ad-client={adClient}
          data-ad-slot={adSlot}
          data-ad-format={slot === 'banner' ? 'horizontal' : 'rectangle'}
          data-full-width-responsive="true"
        />
        {/* AdSense script is loaded once in layout or _document */}
      </div>
    );
  }

  // ── Development / placeholder ────────────────────────────────────────────
  return (
    <div
      ref={ref}
      data-admob-slot={slot}
      aria-hidden="true"
      className={`ad-banner select-none ${className}`}
      style={{ height: dimensions.h }}
    >
      <div className="flex flex-col items-center gap-1 opacity-40">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded bg-[var(--color-muted-2)]" />
          <span className="text-[11px] font-mono tracking-wider text-[var(--color-muted)]">
            AD — {dimensions.label}
          </span>
          <div className="w-3 h-3 rounded bg-[var(--color-muted-2)]" />
        </div>
        <span className="text-[9px] text-[var(--color-muted-2)]">
          Set NEXT_PUBLIC_ADSENSE_CLIENT to activate
        </span>
      </div>
    </div>
  );
}
