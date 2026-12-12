'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { NAV_LINKS, type NavLink } from '@/lib/site';

// Ported from components/navigation.php — shop cart, order tracking and sign-in were removed.
export default function Header({ logo, cta }: { logo: string; cta: string }) {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false); // drives the fade/slide class
  const menuRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Hide header on scroll down, show on scroll up (same thresholds as the PHP version)
  useEffect(() => {
    let last = 0;
    let ticking = false;
    const onScroll = () => {
      const y = window.pageYOffset || document.documentElement.scrollTop;
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        setHidden(y > 100 && y > last);
        last = y <= 0 ? 0 : y;
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openMenu = () => { setMenuOpen(true); setTimeout(() => setMenuVisible(true), 10); };
  const closeMenu = () => { setMenuVisible(false); setTimeout(() => setMenuOpen(false), 300); };

  // Close on outside click / resize / route change
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !buttonRef.current?.contains(t)) closeMenu();
    };
    const onResize = () => { if (window.innerWidth >= 1024) closeMenu(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { closeMenu(); buttonRef.current?.focus(); } };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => { document.removeEventListener('click', onClick); document.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize); };
  }, [menuOpen]);

  useEffect(() => { setMenuVisible(false); setMenuOpen(false); }, [pathname]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  const groupActive = (l: NavLink) => (l.children ? l.children.some((c) => isActive(c.href)) : isActive(l.href));
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  useEffect(() => { setOpenGroup(null); }, [pathname]);

  return (
    <>
      <header
        id="main-header"
        className={`fixed top-0 left-0 right-0 z-50 flex flex-wrap md:justify-start md:flex-nowrap w-full py-2 bg-white/95 backdrop-blur-md border-b border-slate-200/70 transition-transform duration-300 ease-in-out ${hidden ? 'header-hidden' : 'header-visible'}`}
      >
        <nav aria-label="Main" className="main-nav relative max-w-7xl w-full grid px-4 md:px-6 mx-auto">
          <div className="flex items-center">
            <Link className="flex-none rounded-xl inline-block font-semibold" href="/" aria-label="St. Joseph Fish Brokerage — Home">
              <img src={logo} className="logo-big w-auto h-24 transition-all duration-500 hover:scale-110 filter drop-shadow-lg" alt="" />
              <img src={logo} className="lg:hidden logo-small w-auto h-14 transition-all duration-500 hover:scale-110 filter drop-shadow-lg" alt="" />
            </Link>
          </div>

          <div className="top-nav flex items-center justify-center gap-x-1 w-fit mx-auto">
            {NAV_LINKS.map((l) => {
              const on = groupActive(l);
              const base = `relative inline-flex min-h-11 items-center gap-1 px-4 text-[0.95rem] font-medium transition-colors duration-200 ${on ? 'text-slate-900' : 'text-slate-600 hover:text-slate-900'}`;
              const bar = <span aria-hidden="true" className={`absolute left-4 right-4 bottom-1.5 h-0.5 rounded-full bg-orange-500 transition-transform duration-300 origin-left ${on ? 'scale-x-100' : 'scale-x-0'}`} />;
              if (!l.children) {
                return (
                  <Link key={l.href} href={l.href} title={l.title} aria-current={isActive(l.href) ? 'page' : undefined} className={`group ${base}`}>
                    {l.label}{bar}
                  </Link>
                );
              }
              const open = openGroup === l.label;
              return (
                <div
                  key={l.label}
                  className="relative"
                  onMouseEnter={() => setOpenGroup(l.label)}
                  onMouseLeave={() => setOpenGroup(null)}
                  onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpenGroup(null); }}
                  onKeyDown={(e) => { if (e.key === 'Escape') setOpenGroup(null); }}
                >
                  <button type="button" className={base} aria-expanded={open} aria-haspopup="true" aria-controls="nav-newsroom" onClick={() => setOpenGroup(open ? null : l.label)}>
                    {l.label}
                    <svg aria-hidden="true" className={`size-4 transition-transform duration-200 ${open ? 'rotate-180 text-orange-600' : ''}`} fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
                    {bar}
                  </button>
                  <div id="nav-newsroom" className={`absolute left-1/2 top-full z-50 w-80 -translate-x-1/2 pt-3 transition-all duration-200 ${open ? 'visible opacity-100 translate-y-0' : 'invisible opacity-0 -translate-y-1'}`}>
                    <div className="rounded-2xl border border-slate-200/80 bg-white p-2 shadow-[0_24px_48px_-16px_rgba(15,23,42,.3)]">
                      {l.children.map((c) => (
                        <Link key={c.href} href={c.href} aria-current={isActive(c.href) ? 'page' : undefined} className={`group/item flex items-start gap-3 rounded-xl px-3.5 py-3 transition-colors ${isActive(c.href) ? 'bg-orange-50' : 'hover:bg-orange-50/70'}`}>
                          <span aria-hidden="true" className="mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-grad-orange text-white">
                            {c.href === '/events'
                              ? <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                              : <svg className="size-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9.5a2.5 2.5 0 00-2.5-2.5H15" /></svg>}
                          </span>
                          <span>
                            <span className="flex items-center gap-1 text-sm font-semibold text-slate-900">{c.label}<svg aria-hidden="true" className="size-3.5 text-orange-600 opacity-0 -translate-x-1 transition-all group-hover/item:opacity-100 group-hover/item:translate-x-0" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
                            {c.desc && <span className="block text-xs text-slate-500 mt-0.5">{c.desc}</span>}
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="nav-actions flex items-center justify-end gap-x-1">
            <div className="hidden md:flex items-center">
              <img src="/assets/icons/eos.png" className="h-10 w-auto opacity-80 hover:opacity-100 transition-opacity" alt="We Run on EOS" />
            </div>

            <Link
              href="/contact"
              className="min-h-11 py-2 px-5 inline-flex items-center gap-x-2 text-sm font-semibold text-nowrap rounded-full border border-transparent bg-orange-600 text-white hover:bg-orange-700 active:scale-[.98] transition-colors"
            >
              {cta}
            </Link>

            {/* Mobile Navigation Dropdown */}
            <div className="relative inline-flex lg:hidden">
              <button
                ref={buttonRef}
                type="button"
                onClick={(e) => { e.stopPropagation(); if (menuOpen) closeMenu(); else openMenu(); }}
                className="size-11 flex justify-center items-center rounded-full border border-slate-200 text-slate-900 hover:bg-orange-50 transition-colors"
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
                aria-controls="mobile-menu"
              >
                {menuOpen ? (
                  <svg className="shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                ) : (
                  <svg className="shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" x2="21" y1="6" y2="6" /><line x1="3" x2="21" y1="12" y2="12" /><line x1="3" x2="21" y1="18" y2="18" /></svg>
                )}
              </button>

              {menuOpen && (
                <nav id="mobile-menu" aria-label="Mobile" ref={menuRef as React.RefObject<HTMLElement>} className={`mobile-nav-menu ${menuVisible ? 'show' : ''} absolute top-full right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] bg-white border border-gray-200 rounded-2xl shadow-xl z-50`}>
                  <div className="inline-flex px-4 py-3 border-b border-gray-100 text-center">
                    <img src="/assets/icons/eos.png" className="h-10 w-auto" alt="We Run on EOS" />
                    <p className="text-gray-600 text-xs my-auto ms-2 text-start">Entrepreneurial Operating System</p>
                  </div>
                  <div className="p-2 space-y-1">
                    {NAV_LINKS.map((l) => l.children ? (
                      <div key={l.label} className="pt-2">
                        <p className="px-3.5 pb-1 text-[0.7rem] font-bold uppercase tracking-[0.16em] text-slate-500">{l.label}</p>
                        {l.children.map((c) => (
                          <Link key={c.href} href={c.href} onClick={closeMenu} aria-current={isActive(c.href) ? 'page' : undefined} className={`w-full min-h-11 flex items-center gap-x-3 py-3 pl-6 pr-3.5 rounded-xl text-[15px] font-medium ${isActive(c.href) ? 'text-orange-600 bg-orange-50' : 'text-slate-900'} hover:bg-orange-50 transition-colors`}>
                            {c.label}
                          </Link>
                        ))}
                      </div>
                    ) : (
                      <Link key={l.href} href={l.href} onClick={closeMenu} aria-current={isActive(l.href) ? 'page' : undefined} className={`w-full min-h-11 flex items-center gap-x-3 py-3 px-3.5 rounded-xl text-[15px] font-medium ${isActive(l.href) ? 'text-orange-600 bg-orange-50' : 'text-slate-900'} hover:bg-orange-50 transition-colors`}>
                        {l.label === 'About' ? 'About us' : l.label}
                      </Link>
                    ))}
                  </div>
                </nav>
              )}
            </div>
          </div>
        </nav>
      </header>

      <div className="pt-16 md:pt-24" />
    </>
  );
}
