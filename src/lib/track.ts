/**
 * Sends a Google Analytics 4 event from the browser.
 * Works with gtag.js (NEXT_PUBLIC_GA_MEASUREMENT_ID) and with Google Tag Manager
 * (pushed to the dataLayer as { event: name, ... } — add a GA4 Event tag for it in GTM).
 */
type Params = Record<string, string | number | undefined>;
type W = Window & { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] };

export function track(name: string, params: Params = {}) {
  if (typeof window === 'undefined') return;
  const w = window as W;
  try {
    if (typeof w.gtag === 'function') w.gtag('event', name, params);
    else (w.dataLayer = w.dataLayer || []).push({ event: name, ...params });
  } catch {
    /* analytics must never break the page */
  }
}
