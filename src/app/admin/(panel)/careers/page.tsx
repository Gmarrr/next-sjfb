import type { Metadata } from 'next';
import Link from 'next/link';
import { requireAdmin } from '@/lib/supabase/server';
import { Badge, ButtonLink, EmptyState, PageHeader } from '@/components/admin/ui';
import ListToolbar from '@/components/admin/ListToolbar';
import Pagination from '@/components/admin/Pagination';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { deleteJob } from '@/lib/admin/actions';
import { fmtShort } from '@/lib/format';
import type { JobRow } from '@/lib/types';

export const metadata: Metadata = { title: 'Careers' };
const PER = 20;

export default async function AdminCareersPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  const { q, status, page: p } = await searchParams;
  const page = Math.max(1, Number(p) || 1);
  const { supabase } = await requireAdmin();
  let query = supabase.from('job_openings').select('job_id, job_title, job_slug, job_status, location, employment_type, slots, closing_date, display_order, created_at', { count: 'exact' });
  if (q) query = query.ilike('job_title', `%${q}%`);
  if (status) query = query.eq('job_status', status);
  const { data, count } = await query.order('display_order').order('created_at', { ascending: false }).range((page - 1) * PER, page * PER - 1);
  const jobs = (data ?? []) as JobRow[];

  return (
    <>
      <PageHeader
        title="Careers"
        description="Job openings shown on the Careers page. Applications arrive in Messages."
        actions={<><ButtonLink href="/admin/inquiries?type=application" variant="secondary">View applications</ButtonLink><ButtonLink href="/admin/careers/new">+ New position</ButtonLink></>}
      />
      <ListToolbar placeholder="Search positions…" statuses={[{ value: 'open', label: 'Open' }, { value: 'draft', label: 'Draft' }, { value: 'closed', label: 'Closed' }]} />
      {jobs.length === 0 ? (
        <EmptyState title={q || status ? 'No positions match your filters' : 'No job openings yet'} text={q || status ? undefined : 'Add a position and set it to Open to show it on the Careers page.'} action={<ButtonLink href="/admin/careers/new">+ New position</ButtonLink>} />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_1px_2px_rgba(15,23,42,.04),0_4px_16px_-8px_rgba(15,23,42,.08)] overflow-hidden">
          <table className="admin-table w-full text-sm">
            <thead className="bg-slate-50/95 backdrop-blur text-left text-[.7rem] font-bold text-slate-500 uppercase tracking-wider">
              <tr><th className="px-4 py-3">Position</th><th className="px-4 py-3">Slots</th><th className="px-4 py-3 hidden md:table-cell">Closes</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jobs.map((j) => (
                <tr key={j.job_id} className="hover:bg-orange-50/30">
                  <td className="px-4 py-3">
                    <Link href={`/admin/careers/${j.job_id}`} className="group block min-w-0">
                      <p className="font-semibold text-slate-900 group-hover:text-orange-600 truncate">{j.job_title}</p>
                      <p className="text-xs text-slate-500 truncate">{[j.location, j.employment_type].filter(Boolean).join(' · ') || '—'}</p>
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-700">{j.slots}</td>
                  <td className="px-4 py-3 text-slate-600 hidden md:table-cell whitespace-nowrap">{j.closing_date ? fmtShort(j.closing_date) : '—'}</td>
                  <td className="px-4 py-3"><Badge value={j.job_status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      {j.job_status === 'open' && <a href={`/careers#job-${j.job_slug}`} target="_blank" rel="noopener" className="inline-flex min-h-9 items-center px-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors">View</a>}
                      <Link href={`/admin/careers/${j.job_id}`} className="inline-flex min-h-9 items-center px-2.5 rounded-lg text-xs font-semibold text-orange-600 hover:bg-orange-50 transition-colors">Edit</Link>
                      <ConfirmButton small action={deleteJob.bind(null, j.job_id)} confirm={`Delete "${j.job_title}"?`} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={page} total={count ?? 0} perPage={PER} base="/admin/careers" params={{ q, status }} />
    </>
  );
}
