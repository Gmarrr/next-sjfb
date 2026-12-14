import type { Metadata } from 'next';
import { PageHeader } from '@/components/admin/ui';
import JobForm from '@/components/admin/JobForm';
import { requireAdmin } from '@/lib/supabase/server';

export const metadata: Metadata = { title: 'New job opening' };

export default async function NewJobPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="New job opening" back={{ href: '/admin/careers', label: 'All positions' }} />
      <JobForm initial={{ job_title: '', job_slug: '', job_status: 'draft', employment_type: 'Full-time', slots: 1, qualifications: [], display_order: 0 }} />
    </>
  );
}
