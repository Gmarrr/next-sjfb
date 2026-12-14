'use client';

import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { track } from '@/lib/track';

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_FILES = 3;
const MAX_TOTAL_BYTES = 4 * 1024 * 1024;
const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
const inputCls = 'py-3 px-4 block w-full border border-gray-300 rounded-lg text-base sm:text-sm focus:border-orange-500 focus:ring-orange-500 focus:outline-none focus:ring-1 bg-white';
const labelCls = 'block text-xs font-semibold text-gray-700 mb-1.5';
const Req = () => <span className="text-red-600" aria-hidden="true">*</span>;

type Status = { kind: 'idle' | 'loading' | 'success' | 'error'; message?: string };
export type ApplyRole = { slug: string; title: string; location: string | null };

/** Job application form. Submits to /api/apply (saved in Supabase → Admin → Messages, and emailed to HR). */
export default function ApplyForm({ roles, title, text }: { roles: ApplyRole[]; title: string; text: string }) {
  const params = useSearchParams();
  const fileInput = useRef<HTMLInputElement>(null);
  const [role, setRole] = useState('general');
  const [files, setFiles] = useState<File[]>([]);
  const [drag, setDrag] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  // "Apply" buttons on job cards link to /careers?role=<slug>#apply
  useEffect(() => {
    const r = params.get('role');
    if (r && roles.some((x) => x.slug === r)) setRole(r);
  }, [params, roles]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    const rejected: string[] = [];
    const next = [...files];
    Array.from(list).forEach((f) => {
      if (!ALLOWED.includes(f.type) || f.size > MAX_FILE_BYTES) { rejected.push(f.name); return; }
      if (next.length >= MAX_FILES) { rejected.push(`${f.name} (max ${MAX_FILES} files)`); return; }
      if (next.reduce((n, x) => n + x.size, 0) + f.size > MAX_TOTAL_BYTES) { rejected.push(`${f.name} (over 4MB in total)`); return; }
      if (!next.some((x) => x.name === f.name && x.size === f.size)) next.push(f);
    });
    setFiles(next);
    if (rejected.length) setStatus({ kind: 'error', message: `Skipped: ${rejected.join(', ')} — PDF, Word, JPG or PNG up to 2MB each (4MB total).` });
    else if (status.kind === 'error') setStatus({ kind: 'idle' });
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    if (files.length === 0) { setStatus({ kind: 'error', message: 'Please attach your resume (PDF, Word, JPG or PNG).' }); return; }
    setStatus({ kind: 'loading' });
    const data = new FormData(form);
    data.delete('attachments');
    files.forEach((f) => data.append('attachments', f));
    try {
      const res = await fetch('/api/apply', { method: 'POST', body: data });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || 'Something went wrong. Please try again.');
      track('job_application', { position: role });
      setStatus({ kind: 'success' });
      form.reset();
      setFiles([]);
      setRole('general');
    } catch (err) {
      setStatus({ kind: 'error', message: err instanceof Error ? err.message : 'Something went wrong. Please try again.' });
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-orange-100 p-6 sm:p-8 shadow-[0_20px_50px_-24px_rgba(234,88,12,.35)]">
      <h3 className="font-display text-xl font-bold text-navy-900 mb-1">{title}</h3>
      <p className="text-sm text-slate-600 mb-6">{text}</p>

      <div aria-live="polite">
        {status.kind === 'loading' && (
          <div className="mb-4 flex items-center gap-3 p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-800 text-sm font-medium" role="status">
            <svg aria-hidden="true" className="animate-spin size-5 flex-shrink-0" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" strokeDasharray="60" strokeDashoffset="20" /></svg>
            Sending your application…
          </div>
        )}
        {status.kind === 'success' && (
          <div className="mb-4 flex items-center gap-3 p-4 rounded-xl bg-green-50 border border-green-200 text-green-800 text-sm font-medium" role="status">
            <svg aria-hidden="true" className="size-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <p>Application sent! Thank you — our HR team will review it and get back to you within 5–7 business days.</p>
          </div>
        )}
        {status.kind === 'error' && (
          <div className="mb-4 flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium" role="alert">
            <svg aria-hidden="true" className="size-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span>{status.message}</span>
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} noValidate>
        {/* Honeypot — real visitors never see or fill this */}
        <div className="hidden" aria-hidden="true"><input type="text" name="website" tabIndex={-1} autoComplete="off" /></div>

        <div className="mb-4">
          <label className={labelCls} htmlFor="ap-role">Position applying for <Req /></label>
          <select id="ap-role" name="role" required className={inputCls} value={role} onChange={(e) => setRole(e.target.value)}>
            {roles.map((r) => <option key={r.slug} value={r.slug}>{r.title}{r.location ? ` — ${r.location}` : ''}</option>)}
            <option value="general">General application (no specific position)</option>
          </select>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className={labelCls} htmlFor="ap-first">First Name <Req /></label>
            <input id="ap-first" type="text" name="firstName" required maxLength={80} autoComplete="given-name" className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="ap-last">Last Name <Req /></label>
            <input id="ap-last" type="text" name="lastName" required maxLength={80} autoComplete="family-name" className={inputCls} />
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className={labelCls} htmlFor="ap-email">Email <Req /></label>
            <input id="ap-email" type="email" name="email" placeholder="you@example.com" required autoComplete="email" maxLength={160} className={inputCls} />
          </div>
          <div>
            <label className={labelCls} htmlFor="ap-contact">Mobile Number <Req /></label>
            <input id="ap-contact" type="tel" inputMode="tel" name="contact" placeholder="09XX XXX XXXX" required pattern="[0-9+()\s-]{7,20}" maxLength={20} autoComplete="tel" className={inputCls} />
          </div>
        </div>
        <div className="mb-4">
          <label className={labelCls} htmlFor="ap-city">City / Municipality <span className="text-gray-500 font-normal">(optional)</span></label>
          <input id="ap-city" type="text" name="city" placeholder="e.g. Navotas City" maxLength={120} autoComplete="address-level2" className={inputCls} />
        </div>
        <div className="mb-4">
          <label className={labelCls} htmlFor="ap-msg">Tell us about yourself <Req /></label>
          <textarea id="ap-msg" name="message" rows={4} required maxLength={5000} placeholder="Your work experience, skills, and why you'd like to join St. Joseph." className={`${inputCls} resize-y`} />
        </div>
        <div className="mb-5">
          <span className={labelCls}>Resume / CV <Req /> <span className="text-gray-500 font-normal">— you can add up to {MAX_FILES} files</span></span>
          <div
            role="button"
            tabIndex={0}
            aria-label="Upload your resume"
            onClick={() => fileInput.current?.click()}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fileInput.current?.click(); } }}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles(e.dataTransfer.files); }}
            className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition-all hover:border-orange-400 hover:bg-orange-50 ${drag ? 'border-orange-400 bg-orange-50' : 'border-gray-300 bg-gray-50'}`}
          >
            <div className="mx-auto mb-2 flex size-10 items-center justify-center rounded-full bg-orange-100">
              <svg aria-hidden="true" className="size-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
            </div>
            <p className="text-sm font-semibold text-gray-700">Click to upload or drag &amp; drop</p>
            <p className="text-xs text-gray-500 mt-1">PDF, Word, JPG or PNG — max 2MB each, 4MB total</p>
          </div>
          <input ref={fileInput} type="file" name="attachments" multiple accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" className="hidden" onChange={(e) => { addFiles(e.target.files); e.target.value = ''; }} />
          {files.length > 0 && (
            <ul className="mt-2 space-y-1">
              {files.map((f, i) => (
                <li key={f.name + i} className="flex items-center justify-between gap-2 text-xs bg-gray-50 border border-gray-100 rounded-lg px-3 py-2">
                  <span className="truncate text-gray-700">{f.name} <span className="text-gray-500">({(f.size / 1024).toFixed(0)} KB)</span></span>
                  <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} className="min-h-8 px-2 text-red-600 hover:text-red-700 font-semibold">Remove</button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <label className="mb-6 flex items-start gap-3 text-xs text-gray-600 leading-relaxed">
          <input type="checkbox" name="consent" value="yes" required className="mt-0.5 size-4 shrink-0 accent-orange-600" />
          <span>I agree that St. Joseph Fish Brokerage Inc. may collect and process the information and documents I submit for recruitment purposes, in line with the Data Privacy Act of 2012 and the company&apos;s Privacy Policy. <Req /></span>
        </label>
        <button type="submit" disabled={status.kind === 'loading'} className="w-full min-h-12 py-3 px-4 inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm transition-all active:scale-[.98] disabled:opacity-50 disabled:cursor-not-allowed">
          <svg aria-hidden="true" className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
          Submit Application
        </button>
      </form>
    </div>
  );
}
