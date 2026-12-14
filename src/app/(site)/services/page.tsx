import type { Metadata } from 'next';
import EmojiIcon from '@/components/ui/EmojiIcon';
import Breadcrumbs from '@/components/layout/Breadcrumbs';
import MarketTabs, { type MarketView } from '@/components/services/MarketTabs';
import { CtaBand, PageHero, SectionHeading } from '@/components/ui/Premium';
import { getMarkets } from '@/lib/queries';
import { mediaUrl } from '@/lib/supabase';
import { getContent } from '@/lib/content/get';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Services',
  description:
    'St. Joseph Fish Brokerage Inc. operates across Navotas Fish Port Complex, Malabon Fish Port, and Davao Toril — connecting fresh Philippine seafood from fishermen to buyers nationwide.',
  alternates: { canonical: '/services' },
  openGraph: { title: 'Services & Markets | St. Joseph Fish Brokerage Inc.', url: '/services' },
};

/** Extract the iframe src from a stored Google Maps embed (or accept a plain URL). */
function mapUrlFrom(embed: string | null): string {
  if (!embed) return '';
  const decoded = embed.replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  const m = decoded.match(/src=["']([^"']+)["']/);
  const url = m ? m[1] : decoded.trim();
  return /^https:\/\//.test(url) ? url : '';
}

export default async function ServicesPage() {
  const [rows, c] = await Promise.all([getMarkets(), getContent('services')]);
  const markets: MarketView[] = rows.map((m) => ({
    key: m.market_key,
    name: m.market_name,
    locationShort: m.location_short ?? '',
    description: m.description ?? '',
    highlights: Array.isArray(m.highlights) ? m.highlights : [],
    stallCount: m.stall_count ?? 0,
    mainImage: mediaUrl(m.main_image),
    gallery: (Array.isArray(m.gallery_images) ? m.gallery_images : []).filter(Boolean).map((g) => mediaUrl(g)),
    mapUrl: mapUrlFrom(m.map_embed),
    tag: m.tag ?? '',
    products: Array.isArray(m.products_available) ? m.products_available : [],
    team: (m.market_members ?? []).map((t) => ({ name: t.member_name, position: t.position ?? '', image: mediaUrl(t.image_url) })),
  }));

  return (
    <>
      <div className="px-4"><Breadcrumbs items={[{ label: 'Services', href: '/services' }]} /></div>

      {/* HERO */}
      <PageHero eyebrow={c.heroEyebrow} title={c.heroTitle} text={c.heroText} image="/assets/images/contents/hero_banner1.jpg">
        <div className="flex flex-wrap gap-3 justify-center">
          {c.heroPills.map(({ icon, label }) => (
            <span key={label} className="inline-flex items-center gap-2 py-2 px-4 rounded-full bg-white/25 border border-white/50 text-white text-sm font-medium backdrop-blur"><EmojiIcon emoji={icon} className="size-4 text-white" />{label}</span>
          ))}
        </div>
      </PageHero>

      {/* MARKET TABS + PANELS */}
      <section id="market-tabs" className="py-20 md:py-24 bg-ivory scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Our Ports" title={'Four Ports, [One Standard of Freshness]'} text="Choose a port to see what we trade there, its markets and the team on the ground." center className="mb-12" />
          <MarketTabs markets={markets} />
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section id="why" className="py-20 md:py-24 bg-sand border-y border-sand-200 scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow={c.whyEyebrow} title={c.whyTitle} center className="mb-12" />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {c.why.map(({ icon, title, desc }, i) => (
              <div key={title} className="group rounded-3xl border border-slate-200/80 bg-white p-7 shadow-[0_12px_32px_-22px_rgba(15,23,42,.4)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(15,23,42,.45)]" data-aos="fade-up" data-aos-delay={(i % 3) * 80}>
                <div className="mb-5 inline-flex size-12 items-center justify-center rounded-2xl bg-grad-orange text-white shadow-md shadow-orange-500/25 transition-colors "><EmojiIcon emoji={icon} className="size-6" /></div>
                <h3 className="font-display text-xl font-bold text-navy-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <CtaBand title={c.ctaTitle} text={c.ctaText} image="/assets/images/contents/hero_banner2.jpg" primary={{ label: c.ctaButton, href: '/contact' }} secondary={{ label: 'See Our Ports', href: '/services#market-tabs' }} />
    </>
  );
}
