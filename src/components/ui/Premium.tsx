import Link from 'next/link';
import type { ReactNode } from 'react';
import RichTitle from './RichTitle';

/** Small uppercase label with a short orange rule, used above section titles. */
export function Eyebrow({ children, center = false, dark = false }: { children: ReactNode; center?: boolean; dark?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-3 mb-4 text-xs font-bold uppercase tracking-[0.18em] ${dark ? 'text-white' : 'text-orange-600'} ${center ? 'justify-center' : ''}`}>
      <span aria-hidden="true" className={`h-px w-8 ${dark ? 'bg-white' : 'bg-orange-500'}`} />
      {children}
      {center && <span aria-hidden="true" className={`h-px w-8 ${dark ? 'bg-white' : 'bg-orange-500'}`} />}
    </span>
  );
}

/** Eyebrow + serif title + lead text. `title` supports the [highlight] / new-line convention. */
export function SectionHeading({ eyebrow, title, text, center = false, dark = false, className = '' }: {
  eyebrow?: string; title: string; text?: string; center?: boolean; dark?: boolean; className?: string;
}) {
  return (
    <div className={`${center ? 'text-center mx-auto' : ''} max-w-2xl ${className}`} data-aos="fade-up">
      {eyebrow && <Eyebrow center={center} dark={dark}>{eyebrow}</Eyebrow>}
      <h2 className={`font-display text-3xl md:text-[2.6rem] leading-[1.15] font-bold ${dark ? 'text-white' : 'text-slate-900'}`}>
        <RichTitle text={title} hl={dark ? 'text-orange-950 [text-shadow:none]' : 'text-orange-600'} />
      </h2>
      {text && <p className={`mt-4 text-base md:text-lg leading-relaxed ${dark ? 'text-white' : 'text-slate-600'}`}>{text}</p>}
    </div>
  );
}

/** Brand-orange page hero used on inner pages. */
export function PageHero({ eyebrow, title, text, image, children }: {
  eyebrow?: string; title: string; text?: string; image?: string; children?: ReactNode;
}) {
  return (
    <section id="page-hero" className="relative overflow-hidden bg-brand-hero text-white">
      {image && (
        <>
          <img src={image} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-25 mix-blend-luminosity" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-[#ffb340]/90 via-[#fd9a34]/88 to-[#f6741c]/90" />
        </>
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-wave-lines" />
      <div className="relative z-10 max-w-5xl mx-auto px-6 py-20 md:py-28 text-center [text-shadow:0_1px_2px_rgba(124,45,18,.55)]" data-aos="fade-up">
        {eyebrow && <Eyebrow center dark>{eyebrow}</Eyebrow>}
        <h1 className="font-display text-[clamp(2.1rem,5.5vw,3.9rem)] leading-[1.08] font-bold tracking-tight">
          <RichTitle text={title} hl="text-orange-950 [text-shadow:none]" />
        </h1>
        {text && <p className="mt-5 text-base md:text-lg text-white leading-relaxed max-w-2xl mx-auto">{text}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-orange-500/60 to-transparent" />
    </section>
  );
}

/** Full-width brand-orange call-to-action band with optional photo. */
export function CtaBand({ eyebrow, title, text, image, primary, secondary }: {
  eyebrow?: string; title: string; text?: string; image?: string;
  primary: { label: string; href: string }; secondary?: { label: string; href: string };
}) {
  return (
    <section className="relative overflow-hidden bg-brand-hero text-white">
      {image && (
        <>
          <img src={image} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-30" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#ffb340]/95 via-[#fd9a34]/90 to-[#f6741c]/80" />
        </>
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-wave-lines" />
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-20 md:py-24 [text-shadow:0_1px_2px_rgba(124,45,18,.5)] grid gap-10 lg:grid-cols-[1.4fr_1fr] items-center">
        <div data-aos="fade-up">
          {eyebrow && <Eyebrow dark>{eyebrow}</Eyebrow>}
          <h2 className="font-display text-3xl md:text-[2.75rem] leading-[1.12] font-bold"><RichTitle text={title} hl="text-orange-950 [text-shadow:none]" /></h2>
          {text && <p className="mt-5 text-white text-base md:text-lg leading-relaxed max-w-xl">{text}</p>}
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end" data-aos="fade-up" data-aos-delay="100">
          <Link href={primary.href} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-orange-700 [text-shadow:none] shadow-[0_8px_24px_-6px_rgba(0,0,0,.35)] transition hover:bg-orange-50">
            {primary.label}
            <svg aria-hidden="true" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </Link>
          {secondary && (
            <Link href={secondary.href} className="inline-flex min-h-12 items-center rounded-full border border-white px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">
              {secondary.label}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
