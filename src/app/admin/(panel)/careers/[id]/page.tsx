import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHeader } from '@/components/admin/ui';
import JobForm from '@/components/admin/JobForm';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { requireAdmin } from '@/lib/supabase/server';
import { deleteJob } from '@/lib/admin/actions';
import type { JobRow } from '@/lib/types';

export const metadata: Metadata = { title: 'Edit job opening' };

export default async function EditJobPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  const { id } = await params;
  const { created } = await searchParams;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('job_openings').select('*').eq('job_id', Number(id)).maybeSingle();
  if (!data) notFound();
  const j = data as JobRow;
  return (
    <>
      <PageHeader title={j.job_title} back={{ href: '/admin/careers', label: 'All positions' }} actions={<ConfirmButton action={deleteJob.bind(null, j.job_id)} confirm={`Delete "${j.job_title}"? Applications already received are kept in Messages.`} label="Delete position" redirectTo="/admin/careers" />} />
      {created && <div className="mb-5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm p-3">Position created.</div>}
      <JobForm key={j.job_id} initial={{
        job_id: j.job_id, job_title: j.job_title, job_slug: j.job_slug, job_status: j.job_status,
        department: j.department ?? '', location: j.location ?? '', employment_type: j.employment_type ?? '', slots: j.slots,
        job_summary: j.job_summary ?? '', job_description: j.job_description ?? '', qualifications: j.qualifications ?? [],
        closing_date: j.closing_date ?? '', display_order: j.display_order,
      }} />
    </>
  );
}
