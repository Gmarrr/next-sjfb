import type { Metadata } from 'next';
import { Suspense } from 'react';
import Breadcrumbs from '@/components/layout/Breadcrumbs';
import CareerPanel from '@/components/careers/CareerPanel';
import ApplyForm from '@/components/careers/ApplyForm';
import { PageHero, SectionHeading } from '@/components/ui/Premium';
import { getOpenJobs } from '@/lib/queries';
import { getContent } from '@/lib/content/get';
import { fmtShort } from '@/lib/format';
import type { JobRow } from '@/lib/types';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Careers — Open Positions',
  description: 'Join St. Joseph Fish Brokerage Inc. See our open positions and available slots across Navotas, Malabon, Lucena and Davao, and apply online.',
  alternates: { canonical: '/careers' },
};

const Pin = () => <svg aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const Clock = () => <svg aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const Brief = () => <svg aria-hidden="true" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;

function JobCard({ j }: { j: JobRow }) {
  const meta = [
    j.location && { icon: <Pin />, text: j.location },
    j.employment_type && { icon: <Clock />, text: j.employment_type },
    j.department && { icon: <Brief />, text: j.department },
  ].filter(Boolean) as { icon: React.ReactNode; text: string }[];
  const quals = (j.qualifications ?? []).filter(Boolean);
  return (
    <article id={`job-${j.job_slug}`} className="scroll-mt-28 rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-7 shadow-sm shadow-orange-900/5 transition hover:shadow-lg hover:shadow-orange-900/10" data-aos="fade-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="font-display text-xl sm:text-2xl font-bold text-navy-900">{j.job_title}</h3>
          {meta.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
              {meta.map((m) => <li key={m.text} className="inline-flex items-center gap-1.5">{m.icon}{m.text}</li>)}
            </ul>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-2 rounded-full bg-orange-50 px-3.5 py-1.5 text-sm font-bold text-orange-700 ring-1 ring-inset ring-orange-200">
          <span aria-hidden="true" className="size-2 rounded-full bg-orange-500 animate-pulse-dot" />
          {j.slots} {j.slots === 1 ? 'slot' : 'slots'} open
        </span>
      </div>
      {j.job_summary && <p className="mt-4 text-slate-600 leading-relaxed">{j.job_summary}</p>}

      {(j.job_description || quals.length > 0) && (
        <details className="group mt-4 rounded-2xl bg-orange-50/50 open:bg-orange-50/70">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 text-sm font-semibold text-orange-700 [&::-webkit-details-marker]:hidden">
            View details
            <svg aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" /></svg>
          </summary>
          <div className="px-4 pb-5 pt-1 grid gap-6 md:grid-cols-2">
            {j.job_description && (
              <div>
                <h4 className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-500">What you&apos;ll do</h4>
                <div className="rich-text text-sm text-slate-700 leading-relaxed" dangerouslySetInnerHTML={{ __html: j.job_description }} />
              </div>
            )}
            {quals.length > 0 && (
              <div>
                <h4 className="mb-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-500">Qualifications</h4>
                <ul className="space-y-2">
                  {quals.map((q) => (
                    <li key={q} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <span aria-hidden="true" className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-grad-orange">
                        <svg className="size-3 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      </span>
                      {q}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </details>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="text-xs text-slate-500">{j.closing_date ? `Apply until ${fmtShort(j.closing_date)}` : 'Open until filled'}</p>
        <a href={`?role=${encodeURIComponent(j.job_slug)}#apply`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-orange-600 px-5 text-sm font-semibold text-white transition hover:bg-orange-700">
          Apply for this role
          <svg aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </a>
      </div>
    </article>
  );
}

export default async function CareersPage() {
  const [jobs, c, site] = await Promise.all([getOpenJobs(), getContent('careers'), getContent('site')]);
  const totalSlots = jobs.reduce((n, j) => n + (j.slots || 0), 0);
  const roles = jobs.map((j) => ({ slug: j.job_slug, title: j.job_title, location: j.location }));

  return (
    <>
      <div className="px-4"><Breadcrumbs items={[{ label: 'Careers', href: '/careers' }]} /></div>

      <PageHero eyebrow={c.heroEyebrow} title={c.heroTitle} text={c.heroText} image="/assets/images/contents/about_6.jpg">
        <div className="flex flex-wrap justify-center gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/20 border border-white/40 px-4 py-2 text-sm font-semibold text-white backdrop-blur">
            {jobs.length} open {jobs.length === 1 ? 'position' : 'positions'}{totalSlots > 0 ? ` · ${totalSlots} ${totalSlots === 1 ? 'slot' : 'slots'}` : ''}
          </span>
          <a href="#apply" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-orange-700 shadow-lg transition hover:bg-orange-50 [text-shadow:none]">Apply now</a>
        </div>
      </PageHero>

      {/* OPEN POSITIONS */}
      <section className="py-20 md:py-24 bg-ivory scroll-mt-24" id="openings">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <SectionHeading eyebrow={c.openingsEyebrow} title={c.openingsTitle} text={c.openingsText} center className="mb-12" />
          {jobs.length > 0 ? (
            <div className="space-y-5">{jobs.map((j) => <JobCard key={j.job_id} j={j} />)}</div>
          ) : (
            <div className="rounded-3xl border border-dashed border-orange-200 bg-orange-50/40 px-6 py-12 text-center" data-aos="fade-up">
              <span className="mx-auto mb-4 flex size-14 items-center justify-center rounded-full bg-grad-orange text-white"><Brief /></span>
              <h3 className="font-display text-xl font-bold text-navy-900">{c.noOpeningsTitle}</h3>
              <p className="mx-auto mt-2 max-w-xl text-slate-600">{c.noOpeningsText}</p>
              <a href="#apply" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-orange-600 px-6 text-sm font-semibold text-white hover:bg-orange-700">Send a general application</a>
            </div>
          )}
        </div>
      </section>

      {/* WHY WORK WITH US */}
      <section id="why-work" className="py-20 md:py-24 bg-sand border-y border-sand-200 scroll-mt-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <CareerPanel c={c} hrEmail={site.hrEmail} />
          {c.perks.length > 0 && (
            <div className="mt-10" data-aos="fade-up">
              <h3 className="mb-5 text-center text-xs font-bold uppercase tracking-[0.18em] text-orange-700">Why work with us</h3>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {c.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-3 rounded-2xl bg-white border border-orange-100 px-4 py-3.5 text-sm font-medium text-slate-700 shadow-sm">
                    <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-grad-orange">
                      <svg className="size-3.5 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* APPLY */}
      <section className="py-20 md:py-24 bg-ivory scroll-mt-20" id="apply">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <SectionHeading eyebrow={c.applyEyebrow} title={c.applyTitle} center className="mb-10" />
          <Suspense fallback={<div className="h-[720px] rounded-3xl bg-orange-50/60 animate-pulse" />}>
            <ApplyForm roles={roles} title="Application form" text={c.applyText} />
          </Suspense>
        </div>
      </section>
    </>
  );
}
