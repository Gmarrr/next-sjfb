import 'server-only';
import { getSupabase } from './supabase';
import type { EventRow, JobRow, MarketRow } from './types';

// Every query fails soft (returns empty) so a missing table or env var never crashes a page.

/** Open job positions for the Careers page (closing date in the past = hidden). */
export async function getOpenJobs(): Promise<JobRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('job_openings')
    .select('*')
    .eq('job_status', 'open')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });
  if (error) console.error('[getOpenJobs]', error.message);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date());
  return ((data as JobRow[]) ?? []).filter((j) => !j.closing_date || j.closing_date >= today);
}

export async function getPublishedEvents(limit = 6): Promise<EventRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('events')
    .select('*')
    .eq('event_status', 'published')
    .order('event_date', { ascending: false })
    .limit(limit);
  if (error) console.error('[getPublishedEvents]', error.message);
  return (data as EventRow[]) ?? [];
}

export async function getExternalEvents(limit = 3): Promise<EventRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data } = await sb
    .from('events')
    .select('*')
    .eq('event_status', 'published')
    .in('event_category', ['External / Industry', 'Conference', 'Trade Show', 'Expo', 'External'])
    .order('event_date', { ascending: false })
    .limit(limit);
  return (data as EventRow[]) ?? [];
}

/** Next upcoming event that has an RSVP deadline (for the announcement banner). */
export async function getAnnouncementEvent(today: string): Promise<EventRow | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb
    .from('events')
    .select('*')
    .eq('event_status', 'published')
    .gte('event_date', today)
    .not('event_rsvp_deadline', 'is', null)
    .order('event_rsvp_deadline', { ascending: true })
    .limit(1)
    .maybeSingle();
  return (data as EventRow) ?? null;
}

export async function getEventBySlug(slug: string): Promise<EventRow | null> {
  const sb = getSupabase();
  if (!sb) return null;
  const { data } = await sb.from('events').select('*').eq('event_slug', slug).eq('event_status', 'published').maybeSingle();
  return (data as EventRow) ?? null;
}

export async function getMarkets(): Promise<MarketRow[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb
    .from('markets')
    .select('*, market_members(member_id, market_id, member_name, position, image_url, display_order, is_active)')
    .eq('is_active', true)
    .order('display_order', { ascending: true });
  if (error) console.error('[getMarkets]', error.message);
  const rows = (data as MarketRow[]) ?? [];
  return rows.map((m) => ({
    ...m,
    market_members: (m.market_members ?? [])
      .filter((mm) => mm.is_active !== false)
      .sort((a, b) => a.display_order - b.display_order),
  }));
}

/** All published slugs (for the sitemap). */
export async function getAllSlugs(): Promise<{ events: string[] }> {
  const sb = getSupabase();
  if (!sb) return { events: [] };
  const { data } = await sb.from('events').select('event_slug').eq('event_status', 'published');
  return { events: (data ?? []).map((r: { event_slug: string }) => r.event_slug) };
}
