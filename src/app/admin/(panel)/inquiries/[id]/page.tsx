import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { requireAdmin } from '@/lib/supabase/server';
import { Card, PageHeader, btnPrimary } from '@/components/admin/ui';
import InquiryActions from '@/components/admin/InquiryActions';
import ConfirmButton from '@/components/admin/ConfirmButton';
import { deleteInquiry } from '@/lib/admin/actions';

export const metadata: Metadata = { title: 'Message' };

type Inquiry = { id: number; created_at: string; first_name: string; last_name: string; email: string; contact: string | null; sender_type: string | null; subject: string; message: string; market: string | null; status: string; attachments: { name: string; path?: string; size?: number; emailed_to?: string[] }[]; form_type: string | null; position: string | null };

export default async function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from('inquiries').select('*').eq('id', Number(id)).maybeSingle();
  if (!data) notFound();
  let m = data as Inquiry;

  // Opening a new message marks it as read
  if (m.status === 'new') {
    await supabase.from('inquiries').update({ status: 'read' }).eq('id', m.id);
    m = { ...m, status: 'read' };
  }

  const files = await Promise.all((m.attachments ?? []).map(async (a) => {
    if (!a.path) return { ...a, url: undefined }; // job application files are emailed, not stored
    const { data: signed } = await supabase.storage.from('inquiry-attachments').createSignedUrl(a.path, 60 * 60);
    return { ...a, url: signed?.signedUrl };
  }));
  const emailedTo = (m.attachments ?? []).find((a) => a.emailed_to?.length)?.emailed_to ?? [];

  const received = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' }).format(new Date(m.created_at));
  const reply = `mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}&body=${encodeURIComponent(`Hi ${m.first_name},\n\n\n\n—\nSt. Joseph Fish Brokerage Inc.\n\n> ${m.message.split('\n').join('\n> ')}`)}`;

  const isApp = m.form_type === 'application';
  const rows: [string, string][] = [
    ['From', `${m.first_name} ${m.last_name}`], ['Email', m.email], ['Contact number', m.contact ?? '—'],
    ...(isApp
      ? [['Position applied for', m.position ?? 'General application'] as [string, string]]
      : [['I am a', m.sender_type ?? '—'], ['Preferred market', m.market ?? 'Any / Not sure']] as [string, string][]),
    ['Received', received],
  ];

  return (
    <>
      <PageHeader title={m.subject} back={{ href: '/admin/inquiries', label: 'All messages' }}
        actions={<ConfirmButton action={deleteInquiry.bind(null, m.id)} confirm="Delete this message and its attachments?" label="Delete" redirectTo="/admin/inquiries" />} />
      <div className="grid lg:grid-cols-3 gap-5 items-start">
        <Card title={isApp ? 'Job application' : 'Message'} className="lg:col-span-2">
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{m.message}</p>
          {files.length > 0 && (
            <div className="pt-3 border-t border-slate-100">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">{isApp ? 'Resume & documents' : 'Attachments'}</p>
              <ul className="space-y-1.5">
                {files.map((f, i) => (
                  <li key={f.path ?? `${f.name}-${i}`}>{f.url ? <a href={f.url} target="_blank" rel="noopener" className="text-sm font-semibold text-orange-600 hover:underline"><svg aria-hidden="true" className="inline size-3.5 -mt-0.5 mr-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>{f.name}</a> : <span className="text-sm text-slate-500"><svg aria-hidden="true" className="inline size-3.5 -mt-0.5 mr-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24"><path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>{f.name}{f.path ? ' (unavailable)' : ''}</span>}</li>
                ))}
              </ul>
              {emailedTo.length > 0 && <p className="mt-2 text-xs text-slate-500">Resume files are not stored on the website. They were emailed to {emailedTo.join(', ')} — check that inbox.</p>}
            </div>
          )}
          <div className="pt-2"><a href={reply} className={btnPrimary}>Reply by email</a></div>
        </Card>
        <div className="space-y-5">
          <Card title="Status"><InquiryActions id={m.id} status={m.status} /></Card>
          <Card title={isApp ? 'Applicant' : 'Sender'}>
            <dl className="space-y-2 text-sm">
              {rows.map(([k, v]) => (<div key={k}><dt className="text-xs text-slate-500">{k}</dt><dd className="text-slate-800 break-words capitalize-first">{v}</dd></div>))}
            </dl>
          </Card>
        </div>
      </div>
    </>
  );
}
