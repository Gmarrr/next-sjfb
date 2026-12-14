import Link from 'next/link';
import type { ReactNode } from 'react';
import InquiryForm from './InquiryForm';

// Contact page layout: inquiry form + sidebar. Job applications now live on /careers.
export default function ContactTabs({ sidebar, formTitle, formText }: { sidebar: ReactNode; formTitle: string; formText: string }) {
  return (
    <div className="grid lg:grid-cols-[1fr_340px] gap-10 items-start">
      <div data-aos="fade-up">
        <InquiryForm title={formTitle} text={formText} />
      </div>

      <div data-aos="fade-left" data-aos-delay="200" className="space-y-4">
        {sidebar}
        <Link href="/careers" className="group flex items-center gap-4 rounded-2xl bg-white border border-orange-200 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md hover:border-orange-300">
          <span aria-hidden="true" className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-grad-orange text-white">
            <svg className="size-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-bold text-slate-900">Looking for a job?</span>
            <span className="block text-xs text-slate-600">See open positions and apply on our Careers page</span>
          </span>
          <svg aria-hidden="true" className="ms-auto size-4 shrink-0 text-orange-600 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6" /></svg>
        </Link>
      </div>
    </div>
  );
}
