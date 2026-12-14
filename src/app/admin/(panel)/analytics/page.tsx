import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { requireAdmin } from '@/lib/supabase/server';
import { Card, PageHeader } from '@/components/admin/ui';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { refreshInsights } from '@/lib/admin/actions';
import { getInsights, type Insights } from '@/lib/seo-insights';

export const metadata: Metadata = { title: 'Analytics & SEO' };
export const dynamic = 'force-dynamic';

const nf = new Intl.NumberFormat('en-PH');
const num = (n: number) => nf.format(Math.round(n));
const pct = (n: number) => `${(n * 100).toFixed(1)}%`;
const dur = (s: number) => `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, '0')}s`;

/** Change vs the previous 28 days. `lowerIsBetter` for average position. */
function Delta({ cur, prev, lowerIsBetter = false }: { cur: number; prev: number; lowerIsBetter?: boolean }) {
  if (!prev) return <span className="text-xs text-slate-400">no earlier data</span>;
  const change = (cur - prev) / prev;
  const good = lowerIsBetter ? change < 0 : change > 0;
  if (Math.abs(change) < 0.005) return <span className="text-xs text-slate-500">no change</span>;
  return (
    <span className={`text-xs font-semibold ${good ? 'text-emerald-700' : 'text-red-700'}`}>
      {change > 0 ? '▲' : '▼'} {Math.abs(change * 100).toFixed(0)}% <span className="font-normal text-slate-500">vs previous 28 days</span>
    </span>
  );
}

function Stat({ label, value, delta, hint }: { label: string; value: string; delta: ReactNode; hint?: string }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,.04)]">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500" title={hint}>{label}</p>
      <p className="mt-1.5 text-2xl font-extrabold text-slate-900">{value}</p>
      <div className="mt-1">{delta}</div>
    </div>
  );
}

function Bars({ data }: { data: { date: string; users: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.users));
  return (
    <div className="flex h-28 items-end gap-[3px]" role="img" aria-label="Daily visitors over the last 28 days">
      {data.map((d) => (
        <div key={d.date} className="group relative flex-1">
          <div className="rounded-t bg-gradient-to-t from-orange-500 to-amber-300" style={{ height: `${Math.max(4, (d.users / max) * 112)}px` }} />
          <span className="pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap rounded bg-slate-900 px-1.5 py-0.5 text-[10px] text-white opacity-0 group-hover:opacity-100">
            {`${d.date.slice(4, 6)}/${d.date.slice(6, 8)}`}: {d.users}
          </span>
        </div>
      ))}
    </div>
  );
}

const th = 'px-3 py-2 text-left text-[.68rem] font-bold uppercase tracking-wider text-slate-500';
const td = 'px-3 py-2 text-sm text-slate-700';

function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="-mx-5 overflow-x-auto">
      <table className="w-full min-w-[520px]">
        <thead className="bg-slate-50"><tr>{head.map((h, i) => <th key={h} className={`${th} ${i > 0 ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-slate-100">{children}</tbody>
      </table>
    </div>
  );
}

const STATUS: Record<Insights['keywords'][number]['status'], { label: string; cls: string; tip: string }> = {
  strong: { label: 'Strong', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20', tip: 'On the website and on Google’s first page.' },
  improve: { label: 'Improve', cls: 'bg-amber-50 text-amber-800 ring-amber-600/20', tip: 'People search it, but you rank below page 1 or the words are not on the website. Add it naturally to a page.' },
  'no-demand': { label: 'Low searches', cls: 'bg-slate-100 text-slate-600 ring-slate-500/20', tip: 'On the website, but nobody found you with it lately. Consider the wording people use now (see Rising searches).' },
  missing: { label: 'Not used', cls: 'bg-red-50 text-red-700 ring-red-600/20', tip: 'Not on the website and no search results yet.' },
};

function Setup({ cfg }: { cfg: Insights['configured'] }) {
  const Item = ({ ok, children }: { ok: boolean; children: ReactNode }) => (
    <li className="flex items-start gap-2"><span className={`mt-0.5 ${ok ? 'text-emerald-600' : 'text-slate-400'}`}>{ok ? '✔' : '○'}</span><span>{children}</span></li>
  );
  return (
    <Card title="Connect Google Analytics & Search Console" description="Add these in Vercel → Settings → Environment Variables, then redeploy. The website itself is already tracked through Google Tag Manager.">
      <ul className="space-y-1.5 text-sm text-slate-700">
        <Item ok={cfg.serviceAccount}><code className="text-xs">GOOGLE_SERVICE_ACCOUNT_KEY</code> — the JSON key of a Google Cloud service account (Analytics Data API and Search Console API enabled).</Item>
        <Item ok={cfg.ga4}><code className="text-xs">GA4_PROPERTY_ID</code> — GA4 Admin → Property settings → Property ID. Add the service account email as a <em>Viewer</em> under Property access management.</Item>
        <Item ok={cfg.gsc}><code className="text-xs">GSC_SITE_URL</code> — e.g. <code className="text-xs">sc-domain:fishbrokers.net</code>. Add the service account email as a user in Search Console → Settings → Users and permissions.</Item>
      </ul>
    </Card>
  );
}

export default async function AnalyticsPage() {
  await requireAdmin();
  const d = await getInsights();
  const updated = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' }).format(new Date(d.generatedAt));
  const t = d.traffic;
  const s = d.search;
  const mentionsMissing = s?.queries.filter((q) => !q.onSite && q.impressions >= 5).slice(0, 8) ?? [];

  return (
    <>
      <PageHeader
        title="Analytics & SEO"
        description={`Website visitors (Google Analytics 4), Google searches (Search Console) and an SEO check of your pages. Last 28 days · updated ${updated}.`}
        actions={<ConfirmButton action={refreshInsights} confirm="Fetch fresh numbers from Google now?" label="Refresh data" className="inline-flex min-h-10 items-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50" />}
      />

      <div className="space-y-6">
        {(!d.configured.ga4 || !d.configured.gsc) && <Setup cfg={d.configured} />}
        {(d.errors.ga4 || d.errors.gsc) && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {d.errors.ga4 && <p><strong>Google Analytics:</strong> {d.errors.ga4}</p>}
            {d.errors.gsc && <p><strong>Search Console:</strong> {d.errors.gsc}</p>}
          </div>
        )}

        {/* ── Visitors ── */}
        {t && (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <Stat label="Visitors" value={num(t.users.cur)} delta={<Delta {...t.users} />} />
              <Stat label="Visits" value={num(t.sessions.cur)} delta={<Delta {...t.sessions} />} />
              <Stat label="Page views" value={num(t.views.cur)} delta={<Delta {...t.views} />} />
              <Stat label="Engaged" value={pct(t.engagementRate.cur)} delta={<Delta {...t.engagementRate} />} hint="Share of visits that stayed 10s+, viewed 2+ pages or contacted you" />
              <Stat label="Avg. visit" value={dur(t.avgSession.cur)} delta={<Delta {...t.avgSession} />} />
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              <Card title="Daily visitors" className="lg:col-span-2"><Bars data={t.daily} /></Card>
              <Card title="Where visitors come from">
                <ul className="space-y-2 text-sm">
                  {t.channels.map((c) => <li key={c.name} className="flex justify-between gap-3"><span className="text-slate-700">{c.name}</span><span className="font-semibold text-slate-900">{num(c.sessions)}</span></li>)}
                </ul>
                {t.cities.length > 0 && (
                  <>
                    <p className="pt-2 text-xs font-bold uppercase tracking-wide text-slate-500">Top cities</p>
                    <p className="text-sm text-slate-700">{t.cities.map((c) => `${c.name} (${num(c.users)})`).join(' · ')}</p>
                  </>
                )}
              </Card>
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              <Card title="Most visited pages" className="lg:col-span-2">
                <Table head={['Page', 'Views', 'Visitors']}>
                  {t.topPages.map((p) => (
                    <tr key={p.path}><td className={td}><span className="font-medium text-slate-900">{p.path}</span><span className="block truncate text-xs text-slate-500">{p.title}</span></td><td className={`${td} text-right`}>{num(p.views)}</td><td className={`${td} text-right`}>{num(p.users)}</td></tr>
                  ))}
                </Table>
              </Card>
              <Card title="Leads from the website" description="Counted when a form is sent successfully.">
                <ul className="space-y-2 text-sm">
                  <li className="flex justify-between"><span>Contact form inquiries</span><strong>{num(t.events.find((e) => e.name === 'generate_lead')?.count ?? 0)}</strong></li>
                  <li className="flex justify-between"><span>Job applications</span><strong>{num(t.events.find((e) => e.name === 'job_application')?.count ?? 0)}</strong></li>
                  <li className="flex justify-between"><span>“Get in Touch” clicks</span><strong>{num(t.events.find((e) => e.name === 'contact_click')?.count ?? 0)}</strong></li>
                </ul>
              </Card>
            </div>
          </>
        )}

        {/* ── Google Search ── */}
        {s && (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat label="Google clicks" value={num(s.clicks.cur)} delta={<Delta {...s.clicks} />} />
              <Stat label="Shown in Google" value={num(s.impressions.cur)} delta={<Delta {...s.impressions} />} hint="Impressions: how many times the site appeared in results" />
              <Stat label="Click rate" value={pct(s.ctr.cur)} delta={<Delta {...s.ctr} />} />
              <Stat label="Avg. position" value={s.position.cur ? s.position.cur.toFixed(1) : '—'} delta={<Delta {...s.position} lowerIsBetter />} hint="1 = top of Google. Lower is better." />
            </div>
            <div className="grid gap-6 lg:grid-cols-3">
              <Card title="Top searches that found you" description={`Search Console · ${s.range}`} className="lg:col-span-2">
                <Table head={['Search words', 'Clicks', 'Shown', 'Position', 'Trend']}>
                  {s.queries.slice(0, 20).map((q) => {
                    const up = q.prevImpressions ? q.impressions / q.prevImpressions - 1 : null;
                    return (
                      <tr key={q.query}>
                        <td className={td}>{q.query}{!q.onSite && <span className="ml-2 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-600/20">not on site</span>}</td>
                        <td className={`${td} text-right`}>{num(q.clicks)}</td>
                        <td className={`${td} text-right`}>{num(q.impressions)}</td>
                        <td className={`${td} text-right`}>{q.position.toFixed(1)}</td>
                        <td className={`${td} text-right text-xs font-semibold ${up === null ? 'text-sky-700' : up >= 0 ? 'text-emerald-700' : 'text-red-700'}`}>{up === null ? 'new' : `${up >= 0 ? '▲' : '▼'} ${Math.abs(up * 100).toFixed(0)}%`}</td>
                      </tr>
                    );
                  })}
                </Table>
              </Card>
              <div className="space-y-6">
                <Card title="Rising searches" description="Growing fast compared with the 28 days before.">
                  {s.rising.length === 0 ? <p className="text-sm text-slate-500">Nothing rising sharply right now.</p> : (
                    <ul className="space-y-2 text-sm">
                      {s.rising.map((q) => (
                        <li key={q.query} className="flex items-start justify-between gap-3">
                          <span>{q.query}{!q.onSite && <span className="block text-[11px] text-amber-700">Not mentioned on the website yet</span>}</span>
                          <span className="shrink-0 text-xs font-semibold text-emerald-700">{q.prevImpressions ? `▲ ${num(q.impressions - q.prevImpressions)}` : 'new'}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
                <Card title="Top pages on Google">
                  <ul className="space-y-1.5 text-sm">
                    {s.pages.map((p) => <li key={p.page} className="flex justify-between gap-3"><span className="truncate">{p.page}</span><span className="shrink-0 text-slate-500">{num(p.clicks)} clicks</span></li>)}
                  </ul>
                </Card>
              </div>
            </div>
          </>
        )}

        {/* ── Keywords ── */}
        <Card
          title="Your keywords"
          description="Is each target search phrase on the website, and how does it do on Google? Edit the list in Page Content → SEO Keywords."
          actions={<Link href="/admin/content/seo" className="text-sm font-semibold text-orange-700 hover:underline">Edit keywords</Link>}
        >
          <Table head={['Keyword', 'On website', 'Shown in Google', 'Clicks', 'Position', 'Status']}>
            {d.keywords.map((k) => (
              <tr key={k.keyword}>
                <td className={`${td} font-medium text-slate-900`}>{k.keyword}</td>
                <td className={`${td} text-right`}>{k.onSite ? `${k.onSite}×` : '—'}</td>
                <td className={`${td} text-right`}>{s ? num(k.impressions) : '—'}</td>
                <td className={`${td} text-right`}>{s ? num(k.clicks) : '—'}</td>
                <td className={`${td} text-right`}>{k.position ? k.position.toFixed(1) : '—'}</td>
                <td className={`${td} text-right`}><span title={STATUS[k.status].tip} className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${STATUS[k.status].cls}`}>{s || k.status !== 'no-demand' ? STATUS[k.status].label : 'On website'}</span></td>
              </tr>
            ))}
          </Table>
          <p className="text-xs text-slate-500">Hover a status for what to do. “On website” counts how often the exact phrase appears in your page text, ports, events and job posts.</p>
          {mentionsMissing.length > 0 && (
            <div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
              <strong>Ideas:</strong> people found you with these searches, but the words aren’t on the website yet — consider adding them where they fit: {mentionsMissing.map((q) => `“${q.query}”`).join(', ')}.
            </div>
          )}
        </Card>

        {/* ── On-page SEO check ── */}
        <Card title="Page SEO check" description="Checks the live pages for the basics Google looks at: title, description, one main heading, enough text and image descriptions.">
          <Table head={['Page', 'Title', 'Words', 'Result']}>
            {d.audit.map((a) => (
              <tr key={a.path} className="align-top">
                <td className={`${td} font-medium text-slate-900`}>{a.path}</td>
                <td className={td}><span className="line-clamp-2 max-w-md text-xs">{a.title || '—'}</span></td>
                <td className={`${td} text-right`}>{a.words ? num(a.words) : '—'}</td>
                <td className={`${td} text-right`}>
                  {a.error ? <span className="text-xs text-red-700">Could not open page</span>
                    : a.issues.length === 0 ? <span className="text-xs font-semibold text-emerald-700">✔ Looks good</span>
                    : <ul className="space-y-0.5 text-left text-xs text-amber-800">{a.issues.map((i) => <li key={i}>• {i}</li>)}</ul>}
                </td>
              </tr>
            ))}
          </Table>
        </Card>
      </div>
    </>
  );
}
