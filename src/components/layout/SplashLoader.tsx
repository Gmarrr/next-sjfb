'use client';

import { useEffect, useState } from 'react';

const MIN_SHOW = 1000; // ms the splash stays at least (so it doesn't flicker)
const MAX_WAIT = 2600; // never block the page longer than this

/** Seamless wave strip (2 screens wide) used for the rising sea. */
const wavePath = (amp: number, len: number) => {
  let d = `M0 ${amp}`;
  for (let x = 0; x < 2400; x += len) d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`;
  return `${d} V200 H0 Z`;
};

/**
 * Page-load splash: logo over a rising, rolling sea. When the page is ready the waves surge
 * up with a splash of droplets and the screen fades into the site. Shows on a full load or
 * reload only (client-side navigation keeps the layout mounted, so it doesn't repeat).
 */
export default function SplashLoader({ logo }: { logo: string }) {
  const [phase, setPhase] = useState<'show' | 'leave' | 'gone'>('show');

  useEffect(() => {
    const start = performance.now();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      const wait = Math.max(0, MIN_SHOW - (performance.now() - start));
      setTimeout(() => {
        setPhase('leave');
        setTimeout(() => setPhase('gone'), 1100);
      }, wait);
    };
    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish, { once: true });
    const cap = setTimeout(finish, MAX_WAIT);
    return () => { window.removeEventListener('load', finish); clearTimeout(cap); };
  }, []);

  if (phase === 'gone') return null;

  return (
    <div className={`splash${phase === 'leave' ? ' splash-leave' : ''}`} aria-hidden="true">
      <div className="splash-center">
        <img src={logo} alt="" className="splash-logo" />
        <p className="splash-name">St. Joseph Fish Brokerage Inc.</p>
        <div className="splash-dots"><span /><span /><span /></div>
      </div>

      <div className="splash-sea">
        <svg className="splash-wave splash-wave-3" viewBox="0 0 2400 200" preserveAspectRatio="none"><path d={wavePath(18, 300)} /></svg>
        <svg className="splash-wave splash-wave-2" viewBox="0 0 2400 200" preserveAspectRatio="none"><path d={wavePath(14, 240)} /></svg>
        <svg className="splash-wave splash-wave-1" viewBox="0 0 2400 200" preserveAspectRatio="none"><path d={wavePath(10, 200)} /></svg>
        <div className="splash-drops">
          {Array.from({ length: 14 }, (_, i) => (
            <span key={i} style={{ left: `${4 + i * 7}%`, ['--dx' as string]: `${(i % 2 ? 1 : -1) * (12 + (i * 7) % 26)}px`, ['--dy' as string]: `${-(60 + (i * 37) % 90)}px`, animationDelay: `${(i % 5) * 40}ms` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
