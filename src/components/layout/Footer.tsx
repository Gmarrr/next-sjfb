import Link from 'next/link';
import { LegalLink } from './LegalModals';
import FooterScene from './FooterScene';
import { telHref } from '@/components/ui/RichTitle';
import type { Content } from '@/lib/content/schema';

const EXPLORE = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Our Ports', href: '/services#market-tabs' },
];
const COMPANY = [
  { label: 'Events', href: '/events' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact', href: '/contact' },
];

const head = 'mb-4 font-display text-base font-bold text-navy-900';
const link = 'inline-flex min-h-9 items-center text-sm text-navy-700/80 transition-colors hover:text-orange-800';
const social = 'flex size-10 items-center justify-center rounded-full border border-navy-900/10 bg-white/70 text-navy-800 transition hover:-translate-y-0.5 hover:border-orange-400 hover:bg-orange-600 hover:text-white';

// Light, premium footer: ivory → warm sunset, navy type, fish-port sunset illustration at the bottom.
export default function Footer({ site }: { site: Content<'site'> }) {
  return (
    <footer className="relative overflow-hidden bg-[linear-gradient(180deg,#fbf7f0_0%,#fcf1e4_40%,#ffe6cb_100%)] text-navy-800">
      <div className="mx-auto max-w-7xl px-6 pt-16 md:pt-20">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-[1.4fr_1fr_1fr_1fr] lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.5fr]">
          {/* Brand */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Link href="/" aria-label="St. Joseph Fish Brokerage — Home" className="inline-block w-fit transition-opacity hover:opacity-80">
              <img src={site.logo} alt="" className="h-16 w-auto" loading="lazy" />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-navy-700/80">{site.tagline}</p>
            <div className="mt-5 flex gap-2">
              <a href={site.facebookUrl} target="_blank" rel="noopener" aria-label="St. Joseph on Facebook" className={social}>
                <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 10v4h3v7h4v-7h3l1-4h-4v-2a1 1 0 0 1 1-1h3v-4h-3a5 5 0 0 0-5 5v2h-3" /></svg>
              </a>
              <a href={site.tiktokUrl} target="_blank" rel="noopener" aria-label="St. Joseph on TikTok" className={social}>
                <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 7.917v4.034a9.948 9.948 0 0 1-5-1.951v4.5a6.5 6.5 0 1 1-8-6.326v4.326a2.5 2.5 0 1 0 4 2v-11.5h4.083a6.005 6.005 0 0 0 4.917 4.917z" /></svg>
              </a>
              <a href={`mailto:${site.marketingEmail}`} aria-label="Email St. Joseph" className={social}>
                <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>
              </a>
            </div>
          </div>

          <nav aria-label="Explore">
            <h2 className={head}>Explore</h2>
            <ul>{EXPLORE.map((l) => <li key={l.href}><Link href={l.href} className={link}>{l.label}</Link></li>)}</ul>
          </nav>

          <nav aria-label="Company">
            <h2 className={head}>Company</h2>
            <ul>{COMPANY.map((l) => <li key={l.href}><Link href={l.href} className={link}>{l.label}</Link></li>)}</ul>
          </nav>

          <nav aria-label="Legal">
            <h2 className={head}>Legal</h2>
            <ul>
              <li><LegalLink id="privacy">Privacy Policy</LegalLink></li>
              <li><LegalLink id="terms">Terms &amp; Conditions</LegalLink></li>
            </ul>
          </nav>

          <div className="col-span-2 md:col-span-1">
            <h2 className={head}>Get in Touch</h2>
            <ul className="space-y-2.5 text-sm text-navy-700/80">
              <li className="leading-relaxed">{site.address}</li>
              <li><a href={telHref(site.phone)} className={link}>{site.phone}</a></li>
              <li><a href={`mailto:${site.email}`} className={`${link} break-all`}>{site.email}</a></li>
              <li className="inline-flex items-center gap-2 rounded-full border border-navy-900/10 bg-white/70 px-3.5 py-1.5 text-xs font-semibold text-navy-800">
                <span className="size-2 rounded-full bg-emerald-500 shadow-[0_0_0_3px_rgba(16,185,129,.18)]" />
                {site.hours}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-navy-900/10 pt-5 text-xs text-navy-700/70">
          <p>© {new Date().getFullYear()} St. Joseph Fish Brokerage Inc. All rights reserved.</p>
          <p>{site.footerNote}</p>
        </div>
      </div>

      <FooterScene />
    </footer>
  );
}
