import type { Metadata } from 'next';
import Link from 'next/link';
import Hero from '@/components/home/Hero';
import Explore from '@/components/home/Explore';
import PortOperations, { type PortLocation } from '@/components/home/PortOperations';
import { getMarkets } from '@/lib/queries';
import { mediaUrl } from '@/lib/supabase';
import { truncate } from '@/lib/format';
import { getContent } from '@/lib/content/get';
import RichTitle from '@/components/ui/RichTitle';
import { Eyebrow } from '@/components/ui/Premium';

export const revalidate = 300; // refresh Supabase content every 5 minutes

export const metadata: Metadata = {
  title: { absolute: 'St. Joseph Fish Brokerage Inc. | Largest Fish Brokerage in the Philippines' },
  description:
    'St. Joseph Fish Brokerage Inc. is the largest fish brokerage in the Philippines, providing fresh seafood trading, wholesale supply, and nationwide sourcing services.',
  alternates: { canonical: '/' },
  openGraph: { title: 'St. Joseph Fish Brokerage Inc.', description: 'Professional fish brokerage services with excellence and integrity.', url: '/' },
};

export default async function HomePage() {
  const [markets, c] = await Promise.all([getMarkets(), getContent('home')]);

  const locs: PortLocation[] = markets.map((m) => ({
    tag: m.tag ?? '',
    name: m.market_name,
    region: m.location_short ?? '',
    desc: truncate(m.description, 140),
    image: mediaUrl(m.main_image) || '/assets/images/contents/home_3.jpg',
    link: `/services?market=${encodeURIComponent(m.market_key)}`,
  }));

  return (
    <>
      <Hero chip={c.heroChip} eyebrow={c.heroEyebrow} title={c.heroTitle} text={c.heroText} poster={mediaUrl(c.heroPoster)} video={mediaUrl(c.heroVideo)} />

      {/* STATS STRIP */}
      <div className="bg-slate-900 border-b border-orange-500/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-orange-500/10">
            {c.stats.map((st) => (
              <div key={st.label} className="py-7 px-5 sm:px-6">
                <div className="font-display bg-grad-orange bg-clip-text text-transparent text-3xl sm:text-4xl font-bold leading-none">{st.value}</div>
                <div className="text-white text-xs font-semibold tracking-wide mt-2">{st.label}</div>
                <div className="text-slate-400 text-[.6875rem] mt-0.5">{st.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* EXPLORE / ABOUT */}
      <section className="relative overflow-hidden bg-orange-50" id="explore-more">
        <Explore c={c} />
      </section>

      {/* COMPANY OVERVIEW */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-6 text-center" data-aos="fade-up">
          <Eyebrow center>{c.overviewBadge}</Eyebrow>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-slate-900 mb-6 leading-tight">
            <RichTitle text={c.overviewTitle} hl="bg-grad-orange bg-clip-text text-transparent" />
          </h2>
          <div className="rich-text strong-orange text-lg text-slate-500 leading-relaxed" dangerouslySetInnerHTML={{ __html: c.overviewText }} />
        </div>
      </section>

      {/* OPERATIONS / LOCATIONS */}
      <PortOperations locs={locs} badge={c.portsBadge} title={c.portsTitle} />

      {/* CTA BANNER */}
      <div className="relative overflow-hidden shadow-lg" data-aos="fade-up">
        <img src={mediaUrl(c.ctaImage)} alt="St. Joseph Fish Brokerage operations" loading="lazy" className="absolute inset-0 w-full h-full object-cover z-0" />
        <div className="absolute inset-0 z-10 bg-gradient-to-t from-slate-900/95 via-slate-900/75 to-slate-900/40" />
        <div className="relative z-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center space-y-7">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm text-white text-[.7rem] font-bold uppercase tracking-widest">
            <span className="animate-pulse-dot w-2 h-2 rounded-full bg-orange-400 shrink-0" />
            {c.ctaBadge}
          </span>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
            <RichTitle text={c.ctaTitle} hl="bg-grad-orange bg-clip-text text-transparent" />
          </h2>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/contact" className="inline-flex items-center gap-2 text-white text-sm font-semibold bg-grad-cta rounded-full py-3.5 px-8 shadow-[0_4px_20px_rgba(249,115,22,.4)] hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(249,115,22,.5)] transition-all duration-200">
              Contact Our Team
              <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6" /></svg>
            </Link>
            <Link href="/about" className="inline-flex items-center gap-2 text-white text-sm font-semibold bg-white/10 border border-white/25 backdrop-blur-sm rounded-full py-3.5 px-7 hover:bg-white/20 transition-all duration-200">
              Company Profile
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
