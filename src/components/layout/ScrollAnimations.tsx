'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Tiny stand-in for AOS: reveals any element with data-aos when it scrolls into view.
 * Honors data-aos-delay and data-aos-duration (ms) just like the old AOS.init({ once: true }).
 *
 * The reveal uses the Web Animations API (element.animate with fill: 'forwards') instead of
 * adding a class or inline style. That way the server-rendered HTML is never changed, so
 * sections that React hydrates a little later (Suspense / streamed parts of a page) don't
 * trigger "hydration attribute mismatch" errors.
 */
const EASING = 'cubic-bezier(.215,.61,.355,1)';

export default function ScrollAnimations() {
  const pathname = usePathname();

  useEffect(() => {
    document.documentElement.classList.add('aos-ready');
    const done = new WeakSet<Element>();
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const reveal = (el: HTMLElement) => {
      if (done.has(el)) return;
      done.add(el);
      const from = getComputedStyle(el).transform;
      el.animate(
        [
          { opacity: 0, transform: from && from !== 'none' ? from : 'none' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: reduced ? 0 : Number(el.dataset.aosDuration) || 700,
          delay: reduced ? 0 : Number(el.dataset.aosDelay) || 0,
          easing: EASING,
          fill: 'forwards',
        },
      );
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          reveal(entry.target as HTMLElement);
          io.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -60px 0px', threshold: 0.05 },
    );

    const observeAll = () =>
      document.querySelectorAll<HTMLElement>('[data-aos]').forEach((el) => { if (!done.has(el)) io.observe(el); });

    observeAll();
    // Catch elements rendered later (tab panels, client components, streamed sections)
    const mo = new MutationObserver(() => observeAll());
    mo.observe(document.body, { childList: true, subtree: true });

    return () => { io.disconnect(); mo.disconnect(); };
  }, [pathname]);

  return null;
}
