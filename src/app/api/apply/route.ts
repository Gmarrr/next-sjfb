import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabase';
import { inquiryEmailHtml, sendEmail, type EmailAttachment } from '@/lib/email';
import { getContent } from '@/lib/content/get';
import { getOpenJobs } from '@/lib/queries';

export const runtime = 'nodejs';

// Vercel limits a request to ~4.5 MB, so the files together must stay under 4 MB.
const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_TOTAL_BYTES = 4 * 1024 * 1024;
const MAX_FILES = 3;
const ALLOWED_TYPES: Record<string, string> = {
  'application/pdf': 'pdf',
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
};

const str = (fd: FormData, key: string, max: number) => String(fd.get(key) ?? '').trim().slice(0, max);
const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const safeName = (name: string) => name.replace(/[^\w.\- ()]/g, '_').slice(0, 120) || 'attachment';

/**
 * Job application from the Careers page.
 * The resume files are NOT stored on the website: they are attached to an email sent to every
 * address in Admin → Page Content → Careers Page → "Send applications to". Only the applicant's
 * details (and the file names) are saved in Admin → Messages.
 */
export async function POST(req: Request) {
  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return bad('Your files are too large to send. Please keep them under 4MB in total.');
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
  let total = 0;
  for (const f of files) {
    if (!ALLOWED_TYPES[f.type] || f.size > MAX_FILE_BYTES) return bad(`"${f.name}" must be a PDF, Word, JPG or PNG file under 2MB.`);
    total += f.size;
  }
  if (total > MAX_TOTAL_BYTES) return bad('Your files are over 4MB in total. Please send smaller files.');

  // Who receives applications (set by the admin); falls back to the HR email, then ADMIN_EMAIL.
  const [careers, site] = await Promise.all([getContent('careers'), getContent('site')]);
  let recipients = [...new Set((careers.applicationRecipients ?? []).map((e) => e.trim().toLowerCase()).filter((e) => EMAIL_RE.test(e)))];
  if (recipients.length === 0 && EMAIL_RE.test(site.hrEmail ?? '')) recipients = [site.hrEmail];
  if (recipients.length === 0 && process.env.ADMIN_EMAIL) recipients = [process.env.ADMIN_EMAIL];
  if (recipients.length === 0) return bad('Online applications are not available right now. Please email your resume to our HR team.', 503);

  const attachments: EmailAttachment[] = await Promise.all(
    files.map(async (f) => ({ filename: safeName(f.name), content: Buffer.from(await f.arrayBuffer()).toString('base64') })),
  );
  const subject = `Job application: ${position}`.slice(0, 160);

  // 1) Email first — the files only exist in this email, so if it fails the applicant must retry.
  const sent = await sendEmail({
    to: recipients,
    subject: `[Job Application] ${position} — ${first_name} ${last_name}`,
    replyTo: { email, name: `${first_name} ${last_name}` },
    attachments,
    html: inquiryEmailHtml(
      { Name: `${first_name} ${last_name}`, Email: email, Mobile: contact, Position: position, City: city || '—', Subject: subject, 'About the applicant': about, Resume: `${attachments.length} file${attachments.length > 1 ? 's' : ''} attached to this email` },
      [],
      { title: 'New job application', button: { label: 'Open in admin', path: '/admin/inquiries?type=application' }, footerNote: 'Sent by the Careers page on your website. The resume is attached to this email only — it is not stored on the website.' },
    ),
  });
  if (!sent) {
    console.error('[apply] email failed — application not saved');
    return bad('Sorry, we could not send your application right now. Please try again in a few minutes.', 502);
  }

  // 2) Save the applicant's details (no files) so HR can track it in Admin → Messages.
  const sb = getSupabaseAdmin();
  if (sb) {
    const message = city ? `City / Municipality: ${city}\n\n${about}` : about;
    const { error } = await sb.from('inquiries').insert({
      form_type: 'application',
      first_name, last_name, email, contact,
      sender_type: 'applicant',
      subject, message, market: null, position,
      attachments: files.map((f) => ({ name: safeName(f.name), size: f.size, emailed_to: recipients })),
      user_agent: req.headers.get('user-agent')?.slice(0, 300) ?? null,
    });
    if (error) console.error('[apply] insert failed (email was sent)', error.message);
  }

  return NextResponse.json({ ok: true });
}
