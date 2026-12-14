import 'server-only';
import { unstable_cache } from 'next/cache';
import { ga4Report, googleConfig, gscQuery } from './google';
import { getContent } from './content/get';
import { DEFAULTS, type SectionKey } from './content/schema';
import { getMarkets, getOpenJobs, getPublishedEvents } from './queries';
import { SITE_URL } from './site';

export const INSIGHTS_TAG = 'seo-insights';

type Pair = { cur: number; prev: number };
export type Insights = {
  generatedAt: string;
  configured: { serviceAccount: boolean; ga4: boolean; gsc: boolean };
  errors: { ga4?: string; gsc?: string };
  traffic: null | {
    users: Pair; sessions: Pair; views: Pair; engagementRate: Pair; avgSession: Pair;
    daily: { date: string; users: number }[];
    topPages: { path: string; title: string; views: number; users: number }[];
    channels: { name: string; sessions: number }[];
    cities: { name: string; users: number }[];
    events: { name: string; count: number }[];
  };
  search: null | {
    range: string;
    clicks: Pair; impressions: Pair; ctr: Pair; position: Pair;
    queries: { query: string; clicks: number; impressions: number; ctr: number; position: number; prevImpressions: number; onSite: boolean }[];
    pages: { page: string; clicks: number; impressions: number; position: number }[];
    rising: { query: string; impressions: number; prevImpressions: number; position: number; onSite: boolean }[];
  };
  keywords: { keyword: string; onSite: number; impressions: number; clicks: number; position: number | null; status: 'strong' | 'improve' | 'no-demand' | 'missing' }[];
  audit: { path: string; title: string; description: string; h1: number; words: number; missingAlt: number; issues: string[]; error?: string }[];
};

// ── helpers ─────────────────────────────────────────────────────────────────
const STOP = new Set(['the', 'and', 'for', 'with', 'near', 'from', 'what', 'where', 'how', 'best', 'inc', 'ang', 'mga', 'sa', 'ng', 'of', 'in', 'to', 'a']);
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ\s]/g, ' ').replace(/\s+/g, ' ').trim();
const stripHtml = (s: string) => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|&amp;|&#?\w+;/g, ' ');
const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86400000);
const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Every word visitors can read on the website (page text, ports, events, jobs), lower-cased. */
async function siteCorpus(): Promise<string> {
  const parts: string[] = [];
  const walk = (v: unknown) => {
    if (typeof v === 'string') { if (!/^(\/|https?:|#|mailto:)/.test(v)) parts.push(stripHtml(v)); }
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  const keys = (Object.keys(DEFAULTS) as SectionKey[]).filter((k) => k !== 'legal' && k !== 'seo');
  for (const k of keys) walk(await getContent(k));
  const [markets, events, jobs] = await Promise.all([getMarkets(), getPublishedEvents(50), getOpenJobs()]);
  markets.forEach((m) => walk([m.market_name, m.tag, m.location_short, m.description, m.highlights, m.products_available]));
  events.forEach((e) => walk([e.event_title, e.event_excerpt, e.event_category]));
  jobs.forEach((j) => walk([j.job_title, j.job_summary, j.location]));
  return ` ${norm(parts.join(' '))} `;
}

const countPhrase = (corpus: string, phrase: string) => {
  const p = norm(phrase);
  if (!p) return 0;
  return corpus.split(` ${p} `).length - 1 + (corpus.split(` ${p}s `).length - 1);
};

/** True when most of the meaningful words of a search query appear somewhere on the site. */
const coveredBySite = (corpusWords: Set<string>, query: string) => {
  const words = norm(query).split(' ').filter((w) => w.length >= 3 && !STOP.has(w));
  if (words.length === 0) return true;
  const hit = words.filter((w) => corpusWords.has(w) || corpusWords.has(w.replace(/s$/, ''))).length;
  return hit / words.length >= 0.7;
};

const queryMatchesKeyword = (query: string, keyword: string) => {
  const q = ` ${norm(query)} `;
  return norm(keyword).split(' ').filter(Boolean).every((w) => q.includes(` ${w}`));
};

// ── GA4 ─────────────────────────────────────────────────────────────────────
async function loadTraffic(): Promise<NonNullable<Insights['traffic']>> {
  const ranges = [{ startDate: '28daysAgo', endDate: 'yesterday', name: 'cur' }, { startDate: '56daysAgo', endDate: '29daysAgo', name: 'prev' }];
  const cur = [ranges[0]];
  const [totals, daily, pages, channels, cities, events] = await Promise.all([
    ga4Report({ dateRanges: ranges, metrics: ['activeUsers', 'sessions', 'screenPageViews', 'engagementRate', 'averageSessionDuration'].map((name) => ({ name })) }),
    ga4Report({ dateRanges: cur, dimensions: [{ name: 'date' }], metrics: [{ name: 'activeUsers' }], orderBys: [{ dimension: { dimensionName: 'date' } }] }),
    ga4Report({ dateRanges: cur, dimensions: [{ name: 'pagePath' }, { name: 'pageTitle' }], metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }], orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }], limit: 10 }),
    ga4Report({ dateRanges: cur, dimensions: [{ name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }], orderBys: [{ metric: { metricName: 'sessions' }, desc: true }], limit: 8 }),
    ga4Report({ dateRanges: cur, dimensions: [{ name: 'city' }], metrics: [{ name: 'activeUsers' }], orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }], limit: 8 }),
    ga4Report({
      dateRanges: cur, dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }], limit: 10,
      dimensionFilter: { filter: { fieldName: 'eventName', inListFilter: { values: ['generate_lead', 'job_application', 'contact_click', 'file_download'] } } },
    }),
  ]);
  const row = (name: string) => totals.find((r) => r.dims.includes(name))?.mets ?? [0, 0, 0, 0, 0];
  const c = row('cur');
  const p = row('prev');
  const pair = (i: number): Pair => ({ cur: c[i] ?? 0, prev: p[i] ?? 0 });
  return {
    users: pair(0), sessions: pair(1), views: pair(2), engagementRate: pair(3), avgSession: pair(4),
    daily: daily.map((r) => ({ date: r.dims[0], users: r.mets[0] })),
    topPages: pages.map((r) => ({ path: r.dims[0], title: r.dims[1], views: r.mets[0], users: r.mets[1] })),
    channels: channels.map((r) => ({ name: r.dims[0], sessions: r.mets[0] })),
    cities: cities.filter((r) => r.dims[0] && r.dims[0] !== '(not set)').map((r) => ({ name: r.dims[0], users: r.mets[0] })),
    events: events.map((r) => ({ name: r.dims[0], count: r.mets[0] })),
  };
}

// ── Search Console ──────────────────────────────────────────────────────────
async function loadSearch(corpusWords: Set<string>): Promise<NonNullable<Insights['search']>> {
  const end = addDays(new Date(), -3); // Search Console data arrives ~2–3 days late
  const start = addDays(end, -27);
  const prevEnd = addDays(start, -1);
  const prevStart = addDays(prevEnd, -27);
  const cur = { startDate: iso(start), endDate: iso(end) };
  const prev = { startDate: iso(prevStart), endDate: iso(prevEnd) };
  const [qCur, qPrev, totCur, totPrev, pages] = await Promise.all([
    gscQuery({ ...cur, dimensions: ['query'], rowLimit: 250 }),
    gscQuery({ ...prev, dimensions: ['query'], rowLimit: 250 }),
    gscQuery({ ...cur, dimensions: ['date'], rowLimit: 100 }),
    gscQuery({ ...prev, dimensions: ['date'], rowLimit: 100 }),
    gscQuery({ ...cur, dimensions: ['page'], rowLimit: 10 }),
  ]);
  const sum = (rows: typeof totCur) => {
    const clicks = rows.reduce((n, r) => n + r.clicks, 0);
    const impressions = rows.reduce((n, r) => n + r.impressions, 0);
    const position = impressions ? rows.reduce((n, r) => n + r.position * r.impressions, 0) / impressions : 0;
    return { clicks, impressions, ctr: impressions ? clicks / impressions : 0, position };
  };
  const a = sum(totCur);
  const b = sum(totPrev);
  const prevMap = new Map(qPrev.map((r) => [r.keys[0], r.impressions]));
  const queries = qCur
    .map((r) => ({ query: r.keys[0], clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position, prevImpressions: prevMap.get(r.keys[0]) ?? 0, onSite: coveredBySite(corpusWords, r.keys[0]) }))
    .sort((x, y) => y.impressions - x.impressions);
  const rising = queries
    .filter((q) => q.impressions >= 10 && (q.prevImpressions === 0 || q.impressions >= q.prevImpressions * 1.3))
    .sort((x, y) => (y.impressions - y.prevImpressions) - (x.impressions - x.prevImpressions))
    .slice(0, 10)
    .map(({ query, impressions, prevImpressions, position, onSite }) => ({ query, impressions, prevImpressions, position, onSite }));
  return {
    range: `${cur.startDate} → ${cur.endDate}`,
    clicks: { cur: a.clicks, prev: b.clicks }, impressions: { cur: a.impressions, prev: b.impressions },
    ctr: { cur: a.ctr, prev: b.ctr }, position: { cur: a.position, prev: b.position },
    queries: queries.slice(0, 50),
    pages: pages.map((r) => ({ page: r.keys[0].replace(/^https?:\/\/[^/]+/, '') || '/', clicks: r.clicks, impressions: r.impressions, position: r.position })),
    rising,
  };
}

// ── On-page SEO check of the live pages ─────────────────────────────────────
const AUDIT_PATHS = ['/', '/about', '/services', '/events', '/careers', '/contact'];

async function auditPages(): Promise<Insights['audit']> {
  const results: Insights['audit'] = await Promise.all(AUDIT_PATHS.map(async (path): Promise<Insights['audit'][number]> => {
    try {
      const res = await fetch(`${SITE_URL}${path}`, { cache: 'no-store', signal: AbortSignal.timeout(10000), headers: { 'user-agent': 'SJFB-SEO-Check/1.0' } });
      const html = await res.text();
      const title = stripHtml(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '').trim();
      const description = (html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] ?? html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["']/i)?.[1] ?? '').trim();
      const h1 = (html.match(/<h1[\s>]/gi) ?? []).length;
      const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ');
      const words = norm(stripHtml(body)).split(' ').filter((w) => w.length > 1).length;
      const missingAlt = (html.match(/<img(?![^>]*\balt=)[^>]*>/gi) ?? []).length;
      const issues: string[] = [];
      if (!res.ok) issues.push(`Page answered ${res.status}`);
      if (title.length < 30) issues.push('Title is short (aim for 30–60 characters)');
      if (title.length > 65) issues.push('Title may be cut off in Google (over 65 characters)');
      if (!description) issues.push('No meta description');
      else if (description.length < 70) issues.push('Meta description is short (aim for 70–160)');
      else if (description.length > 165) issues.push('Meta description may be cut off (over 160)');
      if (h1 === 0) issues.push('No H1 heading');
      if (h1 > 1) issues.push(`${h1} H1 headings (use one)`);
      if (words < 250) issues.push('Thin content (under 250 words)');
      if (missingAlt) issues.push(`${missingAlt} image${missingAlt > 1 ? 's' : ''} without alt text`);
      return { path, title, description, h1, words, missingAlt, issues };
    } catch (e) {
      return { path, title: '', description: '', h1: 0, words: 0, missingAlt: 0, issues: [], error: errMsg(e) };
    }
  }));
  // Duplicate titles / descriptions hurt rankings
  const seenT = new Map<string, string>();
  const seenD = new Map<string, string>();
  for (const r of results) {
    if (r.title) { const other = seenT.get(r.title); if (other) r.issues.push(`Same title as ${other}`); else seenT.set(r.title, r.path); }
    if (r.description) { const other = seenD.get(r.description); if (other) r.issues.push(`Same description as ${other}`); else seenD.set(r.description, r.path); }
  }
  return results;
}

// ── Put it together (cached for 1 hour; "Refresh" in the admin clears it) ──
async function buildInsights(): Promise<Insights> {
  const cfg = googleConfig();
  const configured = { serviceAccount: !!cfg.serviceAccount, ga4: !!cfg.serviceAccount && !!cfg.ga4Property, gsc: !!cfg.serviceAccount && !!cfg.gscSite };
  const errors: Insights['errors'] = {};
  const corpus = await siteCorpus();
  const corpusWords = new Set(corpus.split(' ').filter(Boolean));

  const [traffic, search, audit] = await Promise.all([
    configured.ga4 ? loadTraffic().catch((e) => { errors.ga4 = errMsg(e); return null; }) : Promise.resolve(null),
    configured.gsc ? loadSearch(corpusWords).catch((e) => { errors.gsc = errMsg(e); return null; }) : Promise.resolve(null),
    auditPages(),
  ]);

  const { targetKeywords } = await getContent('seo');
  const keywords = targetKeywords.filter(Boolean).map((keyword) => {
    const onSite = countPhrase(corpus, keyword);
    const matches = search?.queries.filter((q) => queryMatchesKeyword(q.query, keyword)) ?? [];
    const impressions = matches.reduce((n, q) => n + q.impressions, 0);
    const clicks = matches.reduce((n, q) => n + q.clicks, 0);
    const position = impressions ? matches.reduce((n, q) => n + q.position * q.impressions, 0) / impressions : null;
    const status: Insights['keywords'][number]['status'] =
      onSite > 0 && impressions > 0 && (position ?? 99) <= 10 ? 'strong'
      : impressions > 0 ? 'improve'
      : onSite > 0 ? 'no-demand'
      : 'missing';
    return { keyword, onSite, impressions, clicks, position, status };
  });

  return { generatedAt: new Date().toISOString(), configured, errors, traffic, search, keywords, audit };
}

export const getInsights = unstable_cache(buildInsights, ['seo-insights-v1'], { revalidate: 3600, tags: [INSIGHTS_TAG] });
