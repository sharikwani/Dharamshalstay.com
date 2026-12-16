'use client';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

/** Google AdSense publisher ID (public: it is in every ad tag and in /ads.txt). */
export const ADSENSE_CLIENT = 'ca-pub-9767349153532777';

/**
 * Ads only on reading pages: guides, destinations, essentials, travel updates and facts (owner, 16 Dec 2026).
 * Never on the home page or on hotel, taxi, trek, paragliding, booking, payment, account or admin pages, where a
 * booking is worth far more than an ad click. Loaded when the browser is idle so it does not slow the page.
 */
export const AD_PAGES = /^\/(hi\/)?(blog|destinations|essentials|travel-updates|facts|monasteries-meditation)(\/|$)/;

export default function AdSense() {
  const path = usePathname() || '/';
  const allowed = AD_PAGES.test(path);
  const loaded = useRef(false);

  // Auto ads can leave anchor or side-rail ads behind after an in-app move; a page without ads reloads clean.
  useEffect(() => {
    if (!allowed && loaded.current) window.location.reload();
  }, [allowed]);

  if (process.env.NODE_ENV !== 'production' || !allowed) return null;
  return (
    <Script id="adsense" strategy="lazyOnload" crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      onLoad={() => { loaded.current = true; }} />
  );
}
