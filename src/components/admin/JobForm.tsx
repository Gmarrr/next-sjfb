'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { saveJob, type JobInput } from '@/lib/admin/actions';
import { slugify } from '@/lib/admin/slug';
import { Card, Label, inputCls } from './ui';
import { StringListField } from './ListFields';
import RichTextEditor from './RichTextEditor';
import SaveBar from './SaveBar';
import { useSaveForm } from './useSaveForm';

const STATUS: { value: JobInput['job_status']; label: string; cls: string }[] = [
  { value: 'draft', label: 'Draft', cls: 'bg-amber-50 border-amber-300 text-amber-700' },
  { value: 'open', label: 'Open', cls: 'bg-emerald-50 border-emerald-300 text-emerald-700' },
  { value: 'closed', label: 'Closed', cls: 'bg-slate-100 border-slate-300 text-slate-700' },
];
const TYPES = ['Full-time', 'Part-time', 'Contractual', 'Project-based', 'Internship / OJT'];
const LOCATIONS = ['Navotas Fish Port Complex', 'Malabon', 'Lucena Fish Port Complex', 'Davao Toril Fish Port', 'Main Office – Navotas'];

export default function JobForm({ initial }: { initial: JobInput }) {
  const router = useRouter();
  const isNew = !initial.job_id;
  const { data, set, setData, state, dirty, save } = useSaveForm<JobInput>(initial);
  const [slugTouched, setSlugTouched] = useState(!isNew);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const msg = data.job_status === 'open' ? 'Saved — now listed on the Careers page.' : data.job_status === 'closed' ? 'Saved — hidden from the Careers page.' : 'Saved as draft.';
    const res = await save(saveJob, msg);
    if (res.ok && isNew && res.id) { window.dispatchEvent(new Event('nav-progress:start')); router.replace(`/admin/careers/${res.id}?created=1`); }
    else if (res.ok) router.refresh();
  };

  return (
    <form onSubmit={onSubmit}>
      <div className="grid lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2 space-y-5">
          <Card>
            <div>
              <Label htmlFor="title" required>Position title</Label>
              <input id="title" required placeholder="e.g. Fish Port Checker" className={`${inputCls} text-base font-semibold`} value={data.job_title} onChange={(e) => { const v = e.target.value; setData((d) => ({ ...d, job_title: v, job_slug: slugTouched ? d.job_slug : slugify(v) })); }} />
            </div>
            <div>
              <Label htmlFor="slug" required help="Used to pre-select this position in the application form.">Short ID</Label>
              <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50 focus-within:border-orange-500">
                <span className="pl-3 text-xs text-slate-500">/careers?role=</span>
                <input id="slug" required className="flex-1 bg-transparent py-2 pr-3 text-sm focus:outline-none" value={data.job_slug} onChange={(e) => { setSlugTouched(true); set('job_slug', slugify(e.target.value)); }} />
              </div>
            </div>
            <div>
              <Label htmlFor="sum" help="One or two sentences shown on the job card.">Short summary</Label>
              <textarea id="sum" rows={2} className={inputCls} value={data.job_summary ?? ''} onChange={(e) => set('job_summary', e.target.value)} />
            </div>
          </Card>
          <Card title="Job description" description="Duties and responsibilities. Shown when a visitor opens “View details”.">
            <RichTextEditor value={data.job_description ?? ''} onChange={(v) => set('job_description', v)} folder="careers" minHeight={260} label="Job description" />
          </Card>
          <Card title="Qualifications" description="One requirement per line.">
            <StringListField value={data.qualifications} onChange={(v) => set('qualifications', v)} placeholder="e.g. At least high school graduate" label="Qualification" />
          </Card>
        </div>
        <div className="space-y-5 lg:sticky lg:top-6">
          <Card title="Status">
            <div className="grid grid-cols-3 gap-2">
              {STATUS.map((s) => (
                <button key={s.value} type="button" aria-pressed={data.job_status === s.value} onClick={() => set('job_status', s.value)} className={`py-2 rounded-lg text-sm font-semibold border transition ${data.job_status === s.value ? s.cls : 'border-slate-200 text-slate-500 hover:bg-slate-50'}`}>
                  {s.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500">Only <strong>Open</strong> positions appear on the website.</p>
            <div>
              <Label htmlFor="slots" required help="How many people you are hiring for this position.">Open slots</Label>
              <input id="slots" type="number" min={0} max={999} required className={inputCls} value={data.slots} onChange={(e) => set('slots', Number(e.target.value))} />
            </div>
            <div>
              <Label htmlFor="close" help="Optional. The position hides itself after this date.">Closing date</Label>
              <input id="close" type="date" className={inputCls} value={data.closing_date ?? ''} onChange={(e) => set('closing_date', e.target.value)} />
            </div>
          </Card>
          <Card title="Details">
            <div>
              <Label htmlFor="loc">Location</Label>
              <input id="loc" list="job-locations" className={inputCls} value={data.location ?? ''} onChange={(e) => set('location', e.target.value)} placeholder="e.g. Navotas Fish Port Complex" />
              <datalist id="job-locations">{LOCATIONS.map((l) => <option key={l} value={l} />)}</datalist>
            </div>
            <div>
              <Label htmlFor="dept">Department</Label>
              <input id="dept" className={inputCls} value={data.department ?? ''} onChange={(e) => set('department', e.target.value)} placeholder="e.g. Operations" />
            </div>
            <div>
              <Label htmlFor="type">Employment type</Label>
              <input id="type" list="job-types" className={inputCls} value={data.employment_type ?? ''} onChange={(e) => set('employment_type', e.target.value)} />
              <datalist id="job-types">{TYPES.map((t) => <option key={t} value={t} />)}</datalist>
            </div>
            <div>
              <Label htmlFor="order" help="Lower numbers are listed first.">Display order</Label>
              <input id="order" type="number" className={inputCls} value={data.display_order} onChange={(e) => set('display_order', Number(e.target.value))} />
            </div>
            {!isNew && initial.job_status === 'open' && <a href={`/careers#job-${initial.job_slug}`} target="_blank" rel="noopener" className="text-xs font-semibold text-orange-600 hover:underline">View on website ↗</a>}
          </Card>
        </div>
      </div>
      <SaveBar state={state} dirty={dirty} label={isNew ? 'Create position' : 'Save changes'} />
    </form>
  );
}
