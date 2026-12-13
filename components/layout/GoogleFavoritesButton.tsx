'use client';
import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';

// Google "Add to favorites": readers who add us see our pages more often, with a Favorite badge,
// in AI Overviews, AI Mode and Top Stories. Google's script loads only when the browser is idle;
// the plain link works without it and is hidden once Google's own button has rendered.
const FAVORITES_URL = 'https://www.google.com/preferences/favorites?q=dharamshalastay.com';

export default function GoogleFavoritesButton({ label }: { label: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [googleRendered, setGoogleRendered] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const check = () => { if (el.childElementCount > 0) setGoogleRendered(true); };
    check();
    const obs = new MutationObserver(check);
    obs.observe(el, { childList: true });
    return () => obs.disconnect();
  }, []);

  return (
    <div className="flex items-center gap-3">
      <Script src="https://news.google.com/swg/js/v1/publisher.js" strategy="lazyOnload" />
      <div ref={box} {...{ 'google-favorites-btn': '' }} />
      {!googleRendered && (
        <a href={FAVORITES_URL} target="_blank" rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-slate-600 px-4 py-2 text-sm text-slate-200 hover:border-orange-400 hover:text-orange-400">
          <span aria-hidden="true">&#9733;</span> {label}
        </a>
      )}
    </div>
  );
}
