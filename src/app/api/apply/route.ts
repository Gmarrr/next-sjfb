import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { inquiryEmailHtml, sendEmail } from '@/lib/email';
import { getContent } from '@/lib/content/get';
import { getOpenJobs } from '@/lib/queries';

export const runtime = 'nodejs';

const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_FILES = 3;
const ALLOWED_TYPES: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'application/pdf': 'pdf' };

const str = (fd: FormData, key: string, max: number) => String(fd.get(key) ?? '').trim().slice(0, max);
const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Job application from the Careers page → `inquiries` (form_type = application) + email to HR. */
export async function POST(req: Request) {
  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return bad('Invalid form submission.');
  }

  // Honeypot: bots fill the hidden "website" field — pretend success, store nothing.
  if (str(fd, 'website', 200)) return NextResponse.json({ ok: true });

  const first_name = str(fd, 'firstName', 80);
  const last_name = str(fd, 'lastName', 80);
  const email = str(fd, 'email', 160);
  const contact = str(fd, 'contact', 20);
  const city = str(fd, 'city', 120);
  const about = str(fd, 'message', 5000);
  const roleSlug = str(fd, 'role', 120) || 'general';

  if (!first_name || !last_name || !about) return bad('Please fill in all required fields.');
  if (!EMAIL_RE.test(email)) return bad('Please enter a valid email address.');
  if (!/^[0-9+()\s-]{7,20}$/.test(contact)) return bad('Please enter a valid mobile number.');
  if (str(fd, 'consent', 5) !== 'yes') return bad('Please agree to the privacy notice to send your application.');

  // Only accept positions that are currently open (or a general application)
  let position = 'General application';
  if (roleSlug !== 'general') {
    const job = (await getOpenJobs()).find((j) => j.job_slug === roleSlug);
    if (!job) return bad('That position is no longer open. Please choose another one or send a general application.');
    position = job.job_title + (job.location ? ` (${job.location})` : '');
  }

  const files = fd.getAll('attachments').filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length === 0) return bad('Please attach your resume.');
  if (files.length > MAX_FILES) return bad(`You can attach up to ${MAX_FILES} files.`);
  for (const f of files) {
    if (!ALLOWED_TYPES[f.type] || f.size > MAX_FILE_BYTES) return bad(`"${f.name}" must be a PDF, JPG or PNG under 2MB.`);
  }

  const sb = getSupabaseAdmin();
  if (!sb) return bad('Online applications are not available right now. Please email your resume to our HR team.', 503);

  const stamp = new Date().toISOString().slice(0, 10);
  const uploaded: { name: string; path: string }[] = [];
  for (const f of files) {
    const path = `applications/${stamp}/${crypto.randomUUID()}.${ALLOWED_TYPES[f.type]}`;
    const { error } = await sb.storage.from('inquiry-attachments').upload(path, f, { contentType: f.type, upsert: false });
    if (error) {
      console.error('[apply] upload failed', error.message);
      return bad('Could not upload your resume. Please try again.', 500);
    }
    uploaded.push({ name: f.name.slice(0, 120), path });
  }

  const subject = `Job application: ${position}`.slice(0, 160);
  const message = city ? `City / Municipality: ${city}\n\n${about}` : about;
  const { error: insertError } = await sb.from('inquiries').insert({
    form_type: 'application',
    first_name, last_name, email, contact,
    sender_type: 'applicant',
    subject, message, market: null, position,
    attachments: uploaded,
    user_agent: req.headers.get('user-agent')?.slice(0, 300) ?? null,
  });
  if (insertError) {
    console.error('[apply] insert failed', insertError.message);
    return bad('Something went wrong saving your application. Please try again.', 500);
  }

  // Email HR (best effort — the application is already saved)
  const site = await getContent('site');
  const to = EMAIL_RE.test(site.hrEmail ?? '') ? site.hrEmail : process.env.ADMIN_EMAIL;
  if (to) {
    const links: { name: string; url: string }[] = [];
    for (const u of uploaded) {
      const { data: signed } = await sb.storage.from('inquiry-attachments').createSignedUrl(u.path, 60 * 60 * 24 * 7);
      if (signed?.signedUrl) links.push({ name: u.name, url: signed.signedUrl });
    }
    await sendEmail({
      to,
      subject: `[Job Application] ${position} — ${first_name} ${last_name}`,
      replyTo: { email, name: `${first_name} ${last_name}` },
      html: inquiryEmailHtml(
        { Name: `${first_name} ${last_name}`, Email: email, Mobile: contact, Position: position, City: city || '—', Subject: subject, 'About the applicant': about },
        links,
        { title: 'New job application', button: { label: 'Open in admin', path: '/admin/inquiries?type=application' }, footerNote: 'Sent by the Careers page on your website.' },
      ),
    });
  }

  return NextResponse.json({ ok: true });
}
