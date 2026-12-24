'use client';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { showsAds } from '@/lib/private-pages';

/** Google AdSense publisher ID (public: it is in every ad tag and in /ads.txt). */
export const ADSENSE_CLIENT = 'ca-pub-9767349153532777';

/**
 * Ads on every public page (owner, 24 Dec 2026: ads are the main income; replaces reading-pages-only of 16 Dec).
 * Never on private pages, forms with health details, or "page not found" (see lib/private-pages.ts): Google
 * forbids ads on pages without content and can close the account. Loaded when the browser is idle.
 */
export default function AdSense() {
  const path = usePathname() || '/';
  const allowed = showsAds(path);
  const loaded = useRef(false);
  const [ready, setReady] = useState(false);

  // Auto ads can leave anchor or side-rail ads behind after an in-app move; a page without ads reloads clean.
  useEffect(() => {
    const ok = allowed && !document.querySelector('[data-no-ads]');
    if (!ok && loaded.current) window.location.reload();
    setReady(ok);
  }, [allowed, path]);

  if (process.env.NODE_ENV !== 'production' || !allowed || !ready) return null;
  return (
    <Script id="adsense" strategy="lazyOnload" crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
      onLoad={() => { loaded.current = true; }} />
  );
}
