import type { Metadata } from 'next';
import Link from 'next/link';
import Breadcrumbs from '@/components/layout/Breadcrumbs';
import Lightbox from '@/components/layout/Lightbox';
import EventCard from '@/components/events/EventCard';
import YearMarquee from '@/components/events/YearMarquee';
import { CtaBand, PageHero, SectionHeading } from '@/components/ui/Premium';
import { getAnnouncementEvent, getExternalEvents, getPublishedEvents } from '@/lib/queries';
import { fmtLong, fmtMonthYear, todayManila } from '@/lib/format';
import { getContent } from '@/lib/content/get';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Events & Activities',
  description: 'Upcoming gatherings, past celebrations, and the moments that bring the St. Joseph Fish Brokerage family — and our industry community — together.',
  alternates: { canonical: '/events' },
};

const ACTIVITY_STYLE = [
  { bg: 'bg-teal-50', fg: 'text-teal-600', path: 'M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-2.13a4 4 0 10-4-4 4 4 0 004 4zm6 0a4 4 0 10-4-4' },
  { bg: 'bg-blue-50', fg: 'text-blue-600', path: 'M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422A12.083 12.083 0 0112 21a12.083 12.083 0 01-6.16-10.422L12 14z' },
  { bg: 'bg-orange-50', fg: 'text-orange-600', path: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 10-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z' },
];

// Ported from event.php ("Life at St. Joseph")
export default async function EventsPage() {
  const today = todayManila();
  const [events, extEvents, ann, c] = await Promise.all([getPublishedEvents(6), getExternalEvents(3), getAnnouncementEvent(today), getContent('events_page')]);

  return (
    <>
      <Lightbox />
      <div className="px-4"><Breadcrumbs items={[{ label: 'Events', href: '/events' }]} alwaysShow /></div>

      {/* PAGE HERO */}
      <PageHero eyebrow={c.heroBadge} title={c.heroTitle} text={c.heroText} image="/assets/images/Events2025/YE25_1.jpg" />

      {/* EVENTS */}
      <section className="py-20 md:py-24 bg-white" id="upcoming-events">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow={c.eventsEyebrow} title={c.eventsTitle} text={c.eventsText} center className="mb-14" />

          {events.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {events.map((e, idx) => <EventCard key={e.event_id} e={e} idx={idx} />)}
            </div>
          ) : (
            <div className="text-center py-16" data-aos="fade-up">
              <span className="inline-flex items-center justify-center size-16 rounded-full bg-orange-50 mb-4">
                <svg aria-hidden="true" className="size-8 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              </span>
              <h3 className="text-lg font-semibold text-slate-900">No events at the moment</h3>
              <p className="mt-2 text-sm text-slate-600">Check back soon for our next gathering.</p>
            </div>
          )}
        </div>
      </section>

      {/* COMPANY ACTIVITIES */}
      <section className="py-20 md:py-24 bg-orange-50/60 border-y border-orange-100" id="participation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-12 lg:grid-cols-[1fr_1.15fr] items-start">
          <SectionHeading eyebrow="Internal Engagement" title={c.activitiesTitle} text={c.activitiesText} />
          <ul className="grid gap-4 sm:grid-cols-1" data-aos="fade-up" data-aos-delay="100">
            {c.activities.map((a, i) => {
              const st = ACTIVITY_STYLE[i % ACTIVITY_STYLE.length];
              return (
                <li key={a.title} className="flex items-start gap-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_8px_24px_-18px_rgba(15,23,42,.35)]">
                  <span className="inline-flex items-center justify-center size-11 rounded-xl bg-grad-orange text-white shadow-md shadow-orange-500/25 shrink-0">
                    <svg aria-hidden="true" className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d={st.path} /></svg>
                  </span>
                  <div>
                    <p className="font-bold text-slate-900">{a.title}</p>
                    <p className="text-slate-600 text-sm mt-0.5 leading-relaxed">{a.desc}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* EXTERNAL PARTICIPATION */}
      <section className="relative overflow-hidden py-20 md:py-24 bg-brand-hero text-white [text-shadow:0_1px_2px_rgba(124,45,18,.45)]" id="external">
        <div aria-hidden="true" className="absolute inset-0 bg-wave-lines" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Industry Presence" title={c.externalTitle} text={c.externalText} dark className="mb-12" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {c.externalItems.map((it, i) => (
              <div key={it.title} className="rounded-2xl border border-white/50 bg-white/20 p-6 backdrop-blur-sm [text-shadow:0_1px_2px_rgba(124,45,18,.45)]" data-aos="fade-up" data-aos-delay={i * 80}>
                <span className="font-display text-3xl font-bold text-white">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="mt-3 font-bold text-white">{it.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/90">{it.desc}</p>
              </div>
            ))}
          </div>

          {extEvents.length > 0 && (
            <div className="mt-12" data-aos="fade-up">
              <h3 className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-white">Recent industry events</h3>
              <div className="grid gap-4 md:grid-cols-3">
                {extEvents.map((p) => (
                  <Link key={p.event_id} href={`/events/${p.event_slug}`} className="group block rounded-2xl bg-white p-5 text-slate-900 [text-shadow:none] transition hover:-translate-y-0.5 hover:shadow-xl">
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <span className="text-[0.7rem] font-bold uppercase tracking-[0.14em] text-orange-600">{p.event_category}</span>
                      <span className="text-xs text-slate-500">{fmtMonthYear(p.event_date)}</span>
                    </div>
                    <p className="font-display text-lg font-bold group-hover:text-orange-600 transition-colors">{p.event_title}</p>
                    {p.event_excerpt && <p className="mt-1 text-sm text-slate-600 line-clamp-2">{p.event_excerpt}</p>}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ANNOUNCEMENTS */}
      {ann?.event_rsvp_deadline && (
        <section className="py-12 bg-white" id="announcements">
          <div className="max-w-4xl mx-auto px-6" data-aos="fade-up">
            <div className="flex items-start gap-4 bg-amber-50 border border-amber-200 rounded-2xl p-5">
              <span className="inline-flex items-center justify-center size-10 rounded-full bg-amber-100 text-amber-600 shrink-0">
                <svg className="size-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </span>
              <div>
                <p className="font-bold text-gray-900 mb-1">Event Announcement</p>
                <p className="text-gray-600 text-sm leading-relaxed">
                  Registration for <strong>{ann.event_title}</strong> closes <strong>{fmtLong(ann.event_rsvp_deadline)}</strong>.
                  Schedules are subject to change — please check this page for the latest updates.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* GALLERY (MARQUEE) */}
      <section className="relative overflow-hidden bg-white py-20 md:py-24" id="gallery">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Through the Years" title={c.galleryTitle} text={c.galleryText} center className="mb-12" />
        </div>
        <YearMarquee gallery={c.gallery} />
      </section>

      {/* CTA */}
      <CtaBand
        eyebrow={c.ctaEyebrow}
        title={c.ctaTitle}
        text={c.ctaText}
        image="/assets/images/contents/about_6.jpg"
        primary={{ label: c.ctaPrimary, href: '/careers' }}
        secondary={{ label: c.ctaSecondary, href: '/contact' }}
      />
    </>
  );
}
