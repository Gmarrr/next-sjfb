import 'server-only';
import { createSign } from 'node:crypto';

/**
 * Minimal Google API client (no extra packages): a service-account JWT is exchanged for an
 * access token, then GA4 Data API and Search Console API are called over REST.
 *
 * Environment variables (Vercel → Settings → Environment Variables):
 *   GOOGLE_SERVICE_ACCOUNT_KEY  the service account JSON key (raw JSON or base64 of it)
 *   GA4_PROPERTY_ID             numeric GA4 property ID, e.g. 412345678
 *   GSC_SITE_URL                Search Console property, e.g. sc-domain:fishbrokers.net
 */
type ServiceAccount = { client_email: string; private_key: string };

const SCOPES = ['https://www.googleapis.com/auth/analytics.readonly', 'https://www.googleapis.com/auth/webmasters.readonly'];

export function readServiceAccount(): ServiceAccount | null {
  const raw = process.env.GOOGLE_SERVICE_ACCOUNT_KEY?.trim();
  if (!raw) return null;
  try {
    const json = raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
    const sa = JSON.parse(json) as ServiceAccount;
    if (!sa.client_email || !sa.private_key) return null;
    return { client_email: sa.client_email, private_key: sa.private_key.replace(/\\n/g, '\n') };
  } catch {
    return null;
  }
}

export const googleConfig = () => ({
  serviceAccount: readServiceAccount(),
  ga4Property: process.env.GA4_PROPERTY_ID?.trim().replace(/^properties\//, '') || '',
  gscSite: process.env.GSC_SITE_URL?.trim() || '',
});

const b64url = (input: Buffer | string) => Buffer.from(input).toString('base64').replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');

// Endpoints (overridable only for local testing)
const OAUTH_URL = process.env.GOOGLE_OAUTH_URL || 'https://oauth2.googleapis.com/token';
const GA4_BASE = process.env.GA4_API_BASE || 'https://analyticsdata.googleapis.com';
const GSC_BASE = process.env.GSC_API_BASE || 'https://searchconsole.googleapis.com';

let tokenCache: { token: string; exp: number } | null = null;
let pending: Promise<string> | null = null;

async function accessToken(sa: ServiceAccount): Promise<string> {
  const now0 = Math.floor(Date.now() / 1000);
  if (tokenCache && tokenCache.exp - 60 > now0) return tokenCache.token;
  // Parallel report calls share one sign-in request
  pending ??= fetchToken(sa).finally(() => { pending = null; });
  return pending;
}

async function fetchToken(sa: ServiceAccount): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  if (tokenCache && tokenCache.exp - 60 > now) return tokenCache.token;
  const header = b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64url(JSON.stringify({ iss: sa.client_email, scope: SCOPES.join(' '), aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  const signer = createSign('RSA-SHA256');
  signer.update(`${header}.${claims}`);
  const jwt = `${header}.${claims}.${b64url(signer.sign(sa.private_key))}`;
  const res = await fetch(OAUTH_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt }),
    cache: 'no-store',
  });
  const json = (await res.json()) as { access_token?: string; expires_in?: number; error_description?: string; error?: string };
  if (!res.ok || !json.access_token) throw new Error(`Google sign-in failed: ${json.error_description || json.error || res.status}`);
  tokenCache = { token: json.access_token, exp: now + (json.expires_in ?? 3600) };
  return json.access_token;
}

async function googlePost<T>(url: string, body: unknown): Promise<T> {
  const sa = readServiceAccount();
  if (!sa) throw new Error('GOOGLE_SERVICE_ACCOUNT_KEY is missing or invalid.');
  const res = await fetch(url, {
    method: 'POST',
    headers: { authorization: `Bearer ${await accessToken(sa)}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: { message?: string } };
  if (!res.ok) throw new Error(json.error?.message || `Google API error ${res.status}`);
  return json;
}

// ── GA4 Data API ────────────────────────────────────────────────────────────
export type Ga4Row = { dims: string[]; mets: number[] };
type Ga4Response = { rows?: { dimensionValues?: { value: string }[]; metricValues?: { value: string }[] }[] };

export async function ga4Report(body: {
  dateRanges: { startDate: string; endDate: string; name?: string }[];
  dimensions?: { name: string }[];
  metrics: { name: string }[];
  orderBys?: unknown[];
  limit?: number;
  dimensionFilter?: unknown;
}): Promise<Ga4Row[]> {
  const { ga4Property } = googleConfig();
  if (!ga4Property) throw new Error('GA4_PROPERTY_ID is not set.');
  const json = await googlePost<Ga4Response>(`${GA4_BASE}/v1beta/properties/${ga4Property}:runReport`, body);
  return (json.rows ?? []).map((r) => ({ dims: (r.dimensionValues ?? []).map((d) => d.value), mets: (r.metricValues ?? []).map((m) => Number(m.value) || 0) }));
}

// ── Search Console API ──────────────────────────────────────────────────────
export type GscRow = { keys: string[]; clicks: number; impressions: number; ctr: number; position: number };

export async function gscQuery(body: { startDate: string; endDate: string; dimensions: string[]; rowLimit?: number; dimensionFilterGroups?: unknown[] }): Promise<GscRow[]> {
  const { gscSite } = googleConfig();
  if (!gscSite) throw new Error('GSC_SITE_URL is not set.');
  const json = await googlePost<{ rows?: GscRow[] }>(`${GSC_BASE}/webmasters/v3/sites/${encodeURIComponent(gscSite)}/searchAnalytics/query`, body);
  return json.rows ?? [];
}
