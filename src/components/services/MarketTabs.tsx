'use client';

import Link from 'next/link';
import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

export type MarketView = {
  key: string;
  name: string;
  locationShort: string;
  description: string;
  highlights: string[];
  stallCount: number;
  mainImage: string;
  gallery: string[];
  mapUrl: string;
  tag: string;
  products: string[];
  team: { name: string; position: string; image: string }[];
};

const ImagePlaceholder = () => (
  <div className="w-full h-full flex items-center justify-center bg-orange-50">
    <svg width="64" height="64" fill="none" viewBox="0 0 24 24" stroke="#9ca3af" strokeWidth="1">
      <rect x="3" y="3" width="18" height="18" rx="2" /><path d="m3 9 4-4 4 4 4-6 6 9" /><circle cx="8.5" cy="8.5" r="1.5" />
    </svg>
  </div>
);

function MemberCard({ m }: { m: MarketView['team'][number] }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white px-4 py-6 text-center transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_16px_32px_-18px_rgba(15,23,42,.35)]">
      {m.image && !broken ? (
        <img src={m.image} alt={m.name} loading="lazy" onError={() => setBroken(true)} className="mx-auto mb-3 block h-16 w-16 rounded-full ring-4 ring-orange-100 object-cover" />
      ) : (
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-grad-orange text-xl font-bold font-display text-white">
          {m.name.charAt(0).toUpperCase()}
        </div>
      )}
      <p className="font-semibold text-navy-900 text-sm">{m.name}</p>
      <p className="text-xs text-slate-500 mt-0.5">{m.position}</p>
    </div>
  );
}

function MarketPanel({ m }: { m: MarketView }) {
  const [main, setMain] = useState(m.mainImage);
  const [mainBroken, setMainBroken] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);

  return (
    <div role="tabpanel" id={`panel-${m.key}`} aria-labelledby={`tab-${m.key}`}>
      {/* Market Overview */}
      <div className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-start mb-16">
        <div data-aos="fade-right">
          <div className="group relative rounded-3xl overflow-hidden aspect-[4/3] shadow-[0_30px_60px_-30px_rgba(15,23,42,.55)]">
            {main && !mainBroken ? (
              <img src={main} alt={m.name} loading="lazy" onError={() => setMainBroken(true)} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            ) : (
              <ImagePlaceholder />
            )}
            {m.locationShort && (
              <div className="absolute top-4 left-4 flex items-center gap-2 bg-white/95 backdrop-blur rounded-full px-3.5 py-2 text-xs font-bold text-navy-900 shadow-lg">
                <svg aria-hidden="true" className="size-4 text-orange-600" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" /></svg>
                {m.locationShort}
              </div>
            )}
            {m.stallCount > 0 && (
              <div className="absolute bottom-4 right-4 rounded-full bg-slate-900/80 px-4 py-2 text-[13px] font-semibold text-white backdrop-blur-sm">
                {m.stallCount} {m.stallCount === 1 ? 'Stall' : 'Stalls'}
              </div>
            )}
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-slate-900/50 to-transparent pointer-events-none" />
          </div>

          {m.gallery.length > 0 && (
            <div className="flex gap-3 mt-4 flex-wrap">
              {m.gallery.map((img, idx) => (
                <img
                  key={img}
                  src={img}
                  alt={`Gallery ${idx + 1}`}
                  loading="lazy"
                  onClick={() => { setMain(img); setMainBroken(false); }}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                  className={`w-20 h-16 object-cover rounded-xl cursor-pointer ring-2 ring-offset-2 transition-all hover:ring-orange-500 ${main === img ? 'ring-orange-500' : 'ring-transparent'}`}
                />
              ))}
            </div>
          )}

          {m.mapUrl && (
            <>
              <button type="button" onClick={() => setMapOpen(!mapOpen)} aria-expanded={mapOpen} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-orange-200 bg-white py-2.5 px-5 text-sm font-semibold text-slate-800 transition-all hover:border-orange-900 hover:bg-orange-600 hover:text-white">
                {mapOpen ? (
                  <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                ) : (
                  <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
                )}
                <span>{mapOpen ? 'Hide Map' : 'View on Map'}</span>
              </button>
              {mapOpen && (
                <div className="w-full overflow-hidden mt-4 rounded-2xl">
                  <iframe src={m.mapUrl} className="w-full" height={300} style={{ border: 0, borderRadius: '.75rem' }} allowFullScreen loading="lazy" title={`${m.name} map`} />
                </div>
              )}
            </>
          )}
        </div>

        <div data-aos="fade-left">
          <span className="inline-flex items-center gap-3 mb-4 text-xs font-bold uppercase tracking-[0.18em] text-orange-600"><span aria-hidden="true" className="h-px w-8 bg-orange-500" />{m.tag || m.locationShort || 'St. Joseph Port'}</span>
          <h2 className="font-display text-3xl md:text-[2.4rem] leading-tight font-bold text-navy-900 mb-4">{m.name}</h2>
          <p className="text-slate-600 text-base md:text-[1.05rem] leading-relaxed mb-7">{m.description}</p>
          {m.highlights.length > 0 && (
            <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-200/80 bg-white shadow-[0_12px_32px_-24px_rgba(15,23,42,.4)]">
              {m.highlights.map((h) => (
                <li key={h} className="flex items-start gap-3.5 px-5 py-3.5">
                  <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-grad-orange">
                    <svg width="11" height="11" fill="none" stroke="#fb923c" strokeWidth="3.2" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" /></svg>
                  </span>
                  <span className="text-[0.95rem] text-slate-700 leading-relaxed">{h}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Products available (names only — the online shop was removed) */}
      {m.products.length > 0 && (
        <div className="mb-12">
          <h3 className="flex items-center gap-2.5 font-display font-bold text-navy-900 text-2xl mb-5"><svg aria-hidden="true" className="size-6 text-orange-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M6.5 12c.94-3.46 4.94-6 8.5-6 3.56 0 6.06 2.54 7 6-.94 3.47-3.44 6-7 6s-7.56-2.53-8.5-6Z"/><path d="M18 12v.5"/><path d="M16 17.93a9.77 9.77 0 0 1 0-11.86"/><path d="M7 10.67C7 8 5.58 5.97 2.73 5.5c-1 1.5-1 5 .23 6.5-1.24 1.5-1.24 5-.23 6.5C5.58 18.03 7 16 7 13.33"/></svg>Products Always Available</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {m.products.map((p) => (
              <div key={p} className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-orange-50/50 px-4 py-3.5 transition-all duration-200 hover:border-orange-300 hover:bg-white">
                <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-orange-500" />
                <div className="font-semibold text-navy-900 text-sm">{p}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Team */}
      <div>
        <h3 className="flex items-center gap-2.5 font-display font-bold text-navy-900 text-2xl mb-6"><svg aria-hidden="true" className="size-6 text-orange-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>Our Team at {m.name}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {m.team.map((member) => <MemberCard key={member.name + member.position} m={member} />)}
          <Link href="/careers" className="group flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-orange-200 px-4 py-6 text-center transition-all hover:border-orange-400 hover:bg-orange-50">
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 transition-colors group-hover:bg-orange-100">
              <svg width="20" height="20" fill="none" stroke="#9ca3af" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true" className="transition-colors group-hover:stroke-orange-600"><path d="M12 4v16m8-8H4" /></svg>
            </div>
            <p className="text-sm font-semibold text-gray-500 transition-colors group-hover:text-orange-600">Join the Team</p>
            <p className="text-xs text-gray-500 mt-0.5">View openings</p>
          </Link>
        </div>
      </div>
    </div>
  );
}

/** Reads ?market= from the URL (works for client-side navigation too) and tells MarketTabs. */
function MarketParamSync({ onKey }: { onKey: (key: string | null) => void }) {
  const params = useSearchParams();
  const key = params.get('market');
  useEffect(() => { onKey(key); }, [key, onKey]);
  return null;
}

// Ported from the services.php market tabs (deep link: /services?market=navotas).
export default function MarketTabs({ markets }: { markets: MarketView[] }) {
  const [activeKey, setActiveKey] = useState(markets[0]?.key ?? '');

  // Deep links like /services?market=malabon (also from the header menu while already on /services)
  const selectFromUrl = useCallback((key: string | null) => {
    if (!key) return;
    const k = key.toLowerCase();
    const match = markets.find((m) => m.key === k) ?? markets.find((m) => m.key.includes(k) || m.name.toLowerCase().includes(k));
    if (match) {
      setActiveKey(match.key);
      requestAnimationFrame(() => document.getElementById('market-tabs')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  }, [markets]);

  if (markets.length === 0) {
    return (
      <div className="text-center py-16 text-gray-500">
        <p className="font-semibold text-gray-800">Market details are coming soon.</p>
        <p className="text-sm mt-1">Add markets in Supabase (table: <code>markets</code>) to show them here.</p>
      </div>
    );
  }

  const active = markets.find((m) => m.key === activeKey) ?? markets[0];

  return (
    <>
      <Suspense fallback={null}><MarketParamSync onKey={selectFromUrl} /></Suspense>
      <div className="mb-12 -mx-4 px-4 overflow-x-auto" data-aos="fade-up">
        <div className="grid min-w-max grid-flow-col auto-cols-[minmax(210px,1fr)] gap-3 md:min-w-0 md:grid-flow-row md:grid-cols-4" role="tablist" aria-label="Ports" aria-orientation="horizontal">
          {markets.map((m) => {
            const isActive = m.key === active.key;
            return (
              <button
                key={m.key}
                type="button"
                id={`tab-${m.key}`}
                role="tab"
                aria-controls={`panel-${m.key}`}
                aria-selected={isActive}
                onClick={() => setActiveKey(m.key)}
                className={`relative overflow-hidden rounded-2xl border px-5 py-4 text-left transition-all duration-200 ${isActive ? 'border-orange-700 bg-orange-600 text-white shadow-[0_16px_32px_-16px_rgba(251,146,60,.6)]' : 'border-slate-200 bg-white text-navy-900 hover:border-orange-300 hover:bg-orange-50/60'}`}
              >
                <span className={`block text-[0.7rem] font-bold uppercase tracking-[0.16em] ${isActive ? 'text-orange-100' : 'text-slate-500'}`}>{m.locationShort || 'Port'}</span>
                <span className="mt-1 block font-display text-lg font-bold leading-snug">{m.name}</span>
                <span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-1 bg-amber-300 transition-transform duration-300 origin-left ${isActive ? 'scale-x-100' : 'scale-x-0'}`} />
              </button>
            );
          })}
        </div>
      </div>
      <MarketPanel key={active.key} m={active} />
    </>
  );
}
