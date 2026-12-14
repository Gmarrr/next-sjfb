import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/supabase/server';
import { Badge, EmptyState, PageHeader } from '@/components/admin/ui';
import ListToolbar from '@/components/admin/ListToolbar';
import Pagination from '@/components/admin/Pagination';
import { fmtShort } from '@/lib/format';

export const metadata: Metadata = { title: 'Messages' };
const PER = 20;

type Row = { id: number; created_at: string; first_name: string; last_name: string; email: string; subject: string; status: string; sender_type: string | null; market: string | null; attachments: unknown[]; form_type: string | null; position: string | null };

export default async function InquiriesPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string; type?: string }> }) {
  const { q, status, page: p, type } = await searchParams;
  const page = Math.max(1, Number(p) || 1);
  const { supabase } = await requireAdmin();
  let query = supabase.from('inquiries').select('id, created_at, first_name, last_name, email, subject, status, sender_type, market, attachments, form_type, position', { count: 'exact' });
  if (type === 'application') query = query.eq('form_type', 'application');
  else if (type === 'inquiry') query = query.neq('form_type', 'application');
  if (status) query = query.eq('status', status);
  else query = query.neq('status', 'archived');
  if (q) query = query.or(`subject.ilike.%${q.replace(/[,()]/g, ' ')}%,email.ilike.%${q.replace(/[,()]/g, ' ')}%,first_name.ilike.%${q.replace(/[,()]/g, ' ')}%,last_name.ilike.%${q.replace(/[,()]/g, ' ')}%`);
  const { data, count } = await query.order('created_at', { ascending: false }).range((page - 1) * PER, page * PER - 1);
  const rows = (data ?? []) as Row[];

  return (
    <>
      <PageHeader title="Messages" description="Contact form inquiries and job applications from the Careers page." />
      <nav aria-label="Message type" className="mb-4 inline-flex gap-1 rounded-xl bg-slate-100 p-1">
        {[{ v: '', l: 'All' }, { v: 'inquiry', l: 'Inquiries' }, { v: 'application', l: 'Job applications' }].map((t) => {
          const href = `/admin/inquiries${t.v || status ? `?${new URLSearchParams({ ...(t.v ? { type: t.v } : {}), ...(status ? { status } : {}) })}` : ''}`;
          const active = (type ?? '') === t.v;
          return <Link key={t.l} href={href} aria-current={active ? 'page' : undefined} className={`inline-flex min-h-9 items-center rounded-lg px-3.5 text-sm font-semibold transition ${active ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}>{t.l}</Link>;
        })}
      </nav>
      <ListToolbar placeholder="Search name, email or subject…" statuses={[{ value: 'new', label: 'New' }, { value: 'read', label: 'Read' }, { value: 'replied', label: 'Replied' }, { value: 'archived', label: 'Archived' }]} />
      {rows.length === 0 ? (
        <EmptyState title="No messages here" text={status ? 'Try another filter.' : 'New messages and job applications will appear here.'} />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_-8px_rgba(15,23,42,.08)] divide-y divide-slate-100 overflow-hidden">
          {rows.map((m) => (
            <Link key={m.id} href={`/admin/inquiries/${m.id}`} className={`flex items-center gap-3 px-4 py-3 hover:bg-orange-50/40 ${m.status === 'new' ? 'bg-orange-50/20' : ''}`}>
              <span className={`size-2 rounded-full shrink-0 ${m.status === 'new' ? 'bg-orange-500' : 'bg-transparent'}`} />
              <div className="min-w-0 flex-1">
                <p className={`text-sm truncate ${m.status === 'new' ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>{m.form_type === 'application' && <span className="mr-2 align-middle"><Badge value="application" label="Application" /></span>}{m.subject}</p>
                <p className="text-xs text-slate-500 truncate">{m.first_name} {m.last_name} · {m.email}{m.form_type !== 'application' && m.sender_type ? ` · ${m.sender_type}` : ''}{m.attachments?.length ? ` · ${m.attachments.length} attachment${m.attachments.length > 1 ? 's' : ''}` : ''}</p>
              </div>
              <span className="text-xs text-slate-500 shrink-0 hidden sm:block">{fmtShort(m.created_at)}</span>
              <Badge value={m.status} />
            </Link>
          ))}
        </div>
      )}
      <Pagination page={page} total={count ?? 0} perPage={PER} base="/admin/inquiries" params={{ q, status, type }} />
    </>
  );
}
