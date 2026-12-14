// ════════════════════════════════════════════════════════════════════════════
// Editable page content.
// Each section = one row in the Supabase `site_content` table (key → JSON).
// `defaults` hold the original website text, so the site looks right before anything is edited,
// and any field left empty in the admin falls back to its default.
//
// Text conventions for title fields (shown as help text in the admin):
//   [word]   → highlighted in the orange gradient
//   new line → line break
// ════════════════════════════════════════════════════════════════════════════
import { DEFAULT_PRIVACY_HTML, DEFAULT_TERMS_HTML } from './legal-defaults';
import { YEAR_GALLERY, YEAR_ORDER } from './gallery-defaults';

export type FieldType = 'text' | 'textarea' | 'title' | 'richtext' | 'image' | 'images' | 'video' | 'strings' | 'list' | 'url';

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  help?: string;
  /** For type 'list': the fields of each item */
  fields?: Field[];
  /** Storage folder for uploads */
  folder?: string;
}

export interface SectionGroup { title: string; fields: Field[] }
export interface SectionDef { key: SectionKey; title: string; description: string; path: string; groups: SectionGroup[] }

const TITLE_HELP = 'Wrap words in [square brackets] to highlight them. Press Enter for a line break.';

// ── Defaults (the original website copy) ─────────────────────────────────────
export const DEFAULTS = {
  site: {
    logo: '/assets/icons/square-logo.png',
    headerCta: 'Get in Touch',
    tagline: 'Isda sa Hapag ng Bawat Isa.',
    address: 'Bulungan Ave. corner HACCP St., NFPC NBBS, Navotas, Philippines',
    phone: '(+63) 946-497-3689',
    email: 'stjosephbrokerage23@gmail.com',
    marketingEmail: 'marketing@fishbrokers.net',
    hrEmail: 'hrd@fishbrokers.net',
    hours: 'Open Mon – Sat · 8:00 AM – 6:00 PM',
    facebookUrl: 'https://www.facebook.com/stjosephbroker',
    tiktokUrl: 'https://www.tiktok.com/@stjosephfishbroke',
    footerNote: 'Made with care in Navotas City, Philippines',
  },

  home: {
    heroChip: 'Navotas Fish Port — Live Operations',
    heroEyebrow: 'Established 1986 — Philippines',
    heroTitle: 'Isda sa\nHapag ng\nBawat isa.',
    heroText: 'St. Joseph Fish Brokerage Inc. connects verified Filipino fishermen to institutional markets nationwide — with transparency, integrity, and four decades of trust.',
    heroPoster: '/assets/images/contents/hero_banner1.jpg',
    heroVideo: '/assets/videos/Company-Branding.mp4',
    stats: [
      { value: '40', label: 'Years in Operation', sub: 'Since 1986' },
      { value: '1000+', label: 'Verified Fishermen', sub: 'Direct network' },
      { value: '4', label: 'Port Locations', sub: 'Luzon & Mindanao' },
      { value: '100K+++', label: 'Kilos Daily', sub: 'Fresh, not frozen' },
    ],
    exploreEyebrow: 'Since 1986 · St. Joseph Fish Brokerage Inc.',
    exploreTitle: 'The Largest Fish Brokerage\nNetwork in the [Philippines]',
    exploreText: 'Connecting Filipino fishermen with buyers, wholesalers, restaurants, and retailers — delivering fresh seafood with full traceability, fair pricing, and nationwide reach.',
    explorePills: [
      { value: '1000+', label: 'Verified Suppliers' },
      { value: 'PH', label: 'Nationwide Coverage' },
      { value: 'Daily', label: 'Fresh Catch Sourced' },
    ],
    explorePhotos: [1, 2, 3, 4, 5, 6].map((n) => `/assets/images/contents/home_${n}.jpg`),
    overviewBadge: 'Company Overview',
    overviewTitle: 'More Than a Fish Broker —\n[A Partner in Philippine Seafood]',
    overviewText: '<p>With <strong>40 years</strong> of operations spanning <strong>Navotas</strong>, <strong>Malabon</strong>, <strong>Lucena</strong>, <strong>Davao</strong>, and growing, we serve as the critical link between hardworking Filipino fishermen and the buyers who depend on fresh, traceable seafood every day.</p>',
    portsBadge: 'Port Operations',
    portsTitle: 'Ports. [One National Network.]',
    ctaBadge: 'Partner With Us',
    ctaTitle: 'Ready to Work With the\n[Philippines’ Largest Fish Broker?]',
    ctaImage: '/assets/images/contents/hero_banner2.jpg',
  },

  about: {
    heroBadge: 'Established 1986 · Philippines',
    heroTitle: 'The [Story] Behind the\nPhilippines’ Most Trusted\nFish Broker',
    heroText: 'St. Joseph Fish Brokerage, Inc. (SJFB) has been connecting Filipino fishermen with buyers, traders, and markets for four decades — built on integrity, hard work, and a deep love for the Philippine seafood industry.',
    heroPills: ['40 Years of Experience', 'Navotas · Malabon · Lucena · Davao', '4 Ports', 'Fresh, Never Frozen'],
    collagePhotos: [2, 4, 1, 5, 3].map((n) => `/assets/images/contents/about_${n}.jpg`),
    storyBadge: 'Our Story',
    storyYear: '1986',
    storyTitle: 'A Legacy Built on [Hard Work]',
    storyText: '<p><strong>St. Joseph Fish Brokerage, Inc. (SJFB)</strong> is a trusted fish brokerage and seafood trading company in the Philippines, with 40 years of industry experience. Operating in major fish ports such as Navotas Fish Port Complex, Malabon Bayan Market, Lucena Fish Port Complex (through Cameo Fishing Corporation), and Davao Toril Fish Port, SJFB provides reliable <a href="/services">fish brokerage services</a> to traders, suppliers, and buyers nationwide.</p><p>Founded as a family-owned business and officially established in 1986, SJFB continues to grow through integrity, strong partnerships, and a deep commitment to the Philippine seafood industry.</p>',
    todayText: '40 years later — still hand-picking every batch ourselves.',
    storyPhoto: '/assets/images/contents/about_6.jpg',
    mosaicBadge: 'Behind the Scenes',
    mosaicTitle: 'A Look Inside [SJFB]',
    mosaicPhotos: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((n) => `/assets/images/contents/about_${n}.jpg`),
    coreBadge: 'What We Stand For',
    coreTitle: 'Our [Core Values]',
    coreSubtitle: 'The principles that guide every decision we make.',
    coreValues: [
      { key: 'I AM', value: 'Integrity', desc: 'Doing the right thing at all times, even when no one is watching. We uphold honesty and strong moral principles in every action we take, ensuring that our word is our bond in the global marketplace.' },
      { key: 'I MAKE IT HAPPEN', value: 'Commitment', desc: 'We take ownership and responsibility to deliver results. Our dedication drives us to turn promises into reality, overcoming challenges with determination and perseverance.' },
      { key: 'BIG LOVE', value: 'Passion', desc: 'We pour our hearts into everything we do. This passion fuels our creativity, energy, and dedication to serving our customers and community with genuine care and enthusiasm.' },
      { key: 'THE POWER OF ONE', value: 'Teamwork', desc: 'Every individual contributes to our collective success. We believe that one person can make a difference, and together, we can achieve extraordinary things through collaboration and teamwork.' },
      { key: 'I LIVE MY MARK', value: 'Excellence', desc: 'We strive to leave a positive legacy in everything we do. Our actions today create lasting impact for tomorrow, inspiring others through our example of excellence and integrity.' },
      { key: 'I CAN', value: 'Trust', desc: 'We embrace a can-do attitude that turns challenges into opportunities. With confidence and capability, we believe in our ability to grow, adapt, and succeed in any situation.' },
    ],
  },

  services: {
    heroEyebrow: 'Our Footprint',
    heroTitle: 'Servicing Markets\nAcross the Philippines',
    heroText: 'From the Navotas Fish Port Complex in Metro Manila to Malabon, Lucena and Davao Toril, St. Joseph Fish Brokerage Inc. is where Filipino seafood moves — reliably, fairly, and freshly.',
    heroPills: [
      { icon: '🗺️', label: '4 Major Ports' },
      { icon: '🐟', label: 'Bangus, Tilapia & Isdang Bato' },
      { icon: '🤝', label: '1000+ Fishing Partners' },
    ],
    whyEyebrow: 'Why Partner With Us',
    whyTitle: 'What Sets Us Apart',
    why: [
      { icon: '⚖️', title: 'Fair Pricing Always', desc: 'We do not manipulate market prices. Fishermen and buyers both receive transparent, competitive rates on every transaction.' },
      { icon: '🕐', title: '24-Hour Port Operations', desc: 'Our Navotas and Malabon teams operate before dawn to receive fresh landings — so your stock arrives at peak freshness.' },
      { icon: '📋', title: 'Full Documentation', desc: 'Every lot comes with complete paperwork: origin, weight, price, and transport chain — traceable end to end.' },
      { icon: '🇵🇭', title: 'Nationwide Reach', desc: 'From Metro Manila to Mindanao, our network ensures consistent supply across the Philippine seafood ecosystem.' },
      { icon: '🤝', title: 'Long-Term Relationships', desc: 'Many of our partners have traded with us for decades. Trust is the foundation of everything we do.' },
      { icon: '📈', title: 'Volume Flexibility', desc: "Whether you're ordering 20 kg or 2 tons, we accommodate all order sizes with equal care." },
    ],
    ctaTitle: 'Ready to source fresh Philippine seafood?',
    ctaText: "Contact our team at any of our markets or send us a message — we'll connect you with the right catch.",
    ctaButton: 'Get in Touch',
  },

  events_page: {
    heroBadge: 'Life at St. Joseph',
    heroTitle: 'Events & Activities',
    heroText: 'Upcoming gatherings, past celebrations, and the moments that bring our St. Joseph family — and our industry community — together.',
    eventsEyebrow: 'Mark Your Calendar',
    eventsTitle: 'Events',
    eventsText: 'Join us at our next gatherings — open to employees, partners, and the public depending on the event.',
    activitiesTitle: 'Company Activities',
    activitiesText: 'We invest in our people through regular team building, training, wellness programs, and community-driven CSR initiatives that reflect our values as a company.',
    activities: [
      { title: 'Team Building Events', desc: 'Cross-department activities that build collaboration and trust.' },
      { title: 'Training & Workshops', desc: 'Skills development for handling, quality control, and customer service.' },
      { title: 'Wellness Programs', desc: 'Sports fests and mental health days for a balanced work life.' },
    ],
    externalTitle: 'External Participation',
    externalText: "Beyond our ports, St. Joseph works with the wider seafood industry — port authorities, fisheries agencies, trade groups and coastal communities — to keep Philippine fish trading fair, safe and sustainable.",
    externalItems: [
      { title: 'Industry Forums & Consultations', desc: 'Taking part in fish port stakeholder meetings and consultations on fair trading, food safety and port operations.' },
      { title: 'Trade Expos & Seafood Fairs', desc: 'Representing St. Joseph at seafood and food-industry events to meet buyers, processors and new supply partners.' },
      { title: 'Fishermen & Supplier Visits', desc: 'Visiting fishing communities and fish farms in Luzon and Mindanao to strengthen direct sourcing relationships.' },
      { title: 'Community & CSR Programs', desc: 'Joining coastal clean-ups, feeding programs and relief drives with the communities around our ports.' },
    ],
    galleryTitle: 'Photo Gallery',
    galleryText: 'Hover over a row to pause and explore — click any photo for a closer look.',
    gallery: YEAR_ORDER.map((year) => ({ year, images: YEAR_GALLERY[year] })),
    ctaEyebrow: 'Be Part of the Story',
    ctaTitle: 'Four Decades of Celebrating\n[Our People and Partners]',
    ctaText: 'Behind every catch we trade is a team that has grown together for 40 years. Build your career with us, or partner with St. Joseph at any of our four ports.',
    ctaPrimary: 'Join Our Team',
    ctaSecondary: 'Partner With Us',
  },

  contact: {
    heroEyebrow: 'Reach Out',
    heroTitle: "Let's Talk Fish",
    heroText: "Whether you're a buyer looking for fresh supply, a fisherman wanting a trusted broker, or someone ready to build a career with us — we're here and ready.",
    formTitle: 'Send Us a Message',
    formText: 'For supply and buying inquiries, partnerships, supplier registration, or general questions.',
    locations: [
      { name: 'Navotas Fish Port Complex', address: 'North Bay Blvd South, Navotas City', hours: 'Open Daily, Back Office (8:30 AM - 6:00 PM) till Friday | Markets (6:00 PM - 2:30 AM) till Sunday' },
      { name: 'Malabon Consignacion', address: 'Bayan 1, Bayan 2 & Bayan 4 · Malabon City, Metro Manila', hours: 'Open daily, 6:00 PM - 2:30 AM' },
      { name: 'Lucena Fish Port Complex (Cameo Fishing Corporation)', address: 'Lucena City, Quezon', hours: 'Contact us for trading hours' },
      { name: 'Davao Toril Fish Port', address: 'Toril District, Davao City', hours: 'Open daily, 8:30 AM - 6:00 PM' },
    ],
    phone: '(02) 8397-4929',
    facebookUrl: 'https://facebook.com/stjosephfishbrokerage',
    responseTimes: [
      { label: 'General Inquiries', time: '1–2 days' },
      { label: 'Bulk/Partnership Orders', time: 'Same day' },
      { label: 'Career Applications', time: '5–7 days' },
    ],
  },

  careers: {
    heroEyebrow: 'Careers at St. Joseph',
    heroTitle: 'Build a Career\n[That Lasts]',
    heroText: 'For 40 years, our people have been the reason Filipino seafood moves fairly and freshly. Join a stable, family-oriented team across Navotas, Malabon, Lucena and Davao.',
    openingsEyebrow: 'Open Positions',
    openingsTitle: 'Join the [St. Joseph Family]',
    openingsText: 'Here are the roles we are hiring for right now, with the number of open slots for each. Choose a position to see the details and apply.',
    noOpeningsTitle: 'No open positions right now',
    noOpeningsText: "We're not hiring for a specific role at the moment, but we always welcome good people. Send a general application below and our HR team will keep it on file.",
    applyEyebrow: 'Apply Now',
    applyTitle: 'Send Your [Application]',
    applicationRecipients: ['hrd@fishbrokers.net'],
    applyText: 'Fill in your details, pick the position you are applying for and attach your resume. We review every application and reply within 5–7 business days.',
    careerTagline: 'Built on Trust. | Strengthened by People. | Defined by Legacy.',
    whoWeAre: [
      'A [stable] and [resilient] organization',
      'Employees who are [pioneers] — many have stayed with us for [over 30 years]',
      '[No layoffs] even during the pandemic, because we value people beyond circumstances',
      'A workplace where careers last, with many employees proudly retiring at ages [60–65]',
      'A company that believes in recognizing potential and [promoting from within]',
    ],
    wantToBe: [
      'A [fun] and [engaging] place to work',
      'A workplace that feels like a [second home] — supportive, warm, and welcoming',
      'A culture where people [grow, belong], and [thrive] together',
    ],
    promiseTitle: 'Where [Careers] Last. Where [People Belong].',
    promiseText: 'Stability is not just our message — it is our track record.',
    hiringTitle: "We're always looking for people who stay.",
    hiringText: "We hire in small numbers, when we know a role is a real, lasting fit, not just a seat to fill. That's why so many of our people stay for decades.",
    hiringStats: [
      { value: '30+', label: 'years, our longest-tenured teammates' },
      { value: '0', label: 'layoffs, even through the pandemic' },
      { value: '60–65', label: 'the age many of our team retire at, with us' },
    ],
    hiringCta: "If that sounds like the kind of place you want to build a career, not just take a job, apply for one of our open positions or send a general application with your resume. Our HR team reads every application personally.",
    perks: ['Good minimum compensation + benefits', 'SSS, PhilHealth, Pag-IBIG covered', '13th month pay + performance bonuses', 'Career growth within our growing network', 'Stable, family-oriented workplace culture', 'Meals / allowances for port-side roles'],
  },

  seo: {
    targetKeywords: [
      'fish brokerage', 'fish broker philippines', 'st joseph fish brokerage', 'navotas fish port', 'malabon fish market',
      'lucena fish port', 'davao fish port', 'bangus supplier', 'isdang bato', 'tilapia supplier',
      'fresh fish supplier', 'seafood supplier philippines', 'wholesale fish', 'fish trading',
    ],
  },

  legal: {
    effectiveDate: 'December 14, 2026',
    privacyHtml: DEFAULT_PRIVACY_HTML,
    termsHtml: DEFAULT_TERMS_HTML,
  },
};

export type SectionKey = keyof typeof DEFAULTS;
export type Content<K extends SectionKey> = (typeof DEFAULTS)[K];

// ── Admin form layout for each section ───────────────────────────────────────
const t = (name: string, label: string, help?: string): Field => ({ name, label, type: 'text', help });
const ta = (name: string, label: string, help?: string): Field => ({ name, label, type: 'textarea', help });
const title = (name: string, label: string): Field => ({ name, label, type: 'title', help: TITLE_HELP });
const rich = (name: string, label: string): Field => ({ name, label, type: 'richtext' });
const img = (name: string, label: string, folder = 'pages'): Field => ({ name, label, type: 'image', folder });
const imgs = (name: string, label: string, help?: string, folder = 'pages'): Field => ({ name, label, type: 'images', folder, help });
const strs = (name: string, label: string, help?: string): Field => ({ name, label, type: 'strings', help });
const list = (name: string, label: string, fields: Field[], help?: string): Field => ({ name, label, type: 'list', fields, help });

export const SECTIONS: SectionDef[] = [
  {
    key: 'site', title: 'Header, Footer & Contact Info', path: '/', description: 'Logo, contact details and social links used across every page.',
    groups: [
      { title: 'Header', fields: [img('logo', 'Logo', 'branding'), t('headerCta', 'Header button text')] },
      { title: 'Contact details', fields: [t('address', 'Address'), t('phone', 'Phone'), t('email', 'Footer email'), t('marketingEmail', 'Marketing email', 'Used for the email icon, privacy contact and form fallback.'), t('hrEmail', 'HR email (job applications)'), t('hours', 'Office hours')] },
      { title: 'Footer & social', fields: [t('tagline', 'Footer tagline'), { name: 'facebookUrl', label: 'Facebook URL', type: 'url' }, { name: 'tiktokUrl', label: 'TikTok URL', type: 'url' }, t('footerNote', 'Bottom-right note')] },
    ],
  },
  {
    key: 'home', title: 'Home Page', path: '/', description: 'Hero video, stats, photo collage, overview and call-to-action.',
    groups: [
      { title: 'Hero', fields: [t('heroChip', 'Top-right chip'), t('heroEyebrow', 'Small text above title'), title('heroTitle', 'Title'), ta('heroText', 'Intro text'), { name: 'heroVideo', label: 'Background video (MP4)', type: 'video', folder: 'videos', help: 'Keep it under ~20 MB, H.264 MP4.' }, img('heroPoster', 'Poster image (shown while the video loads)')] },
      { title: 'Stats strip', fields: [list('stats', 'Stats', [t('value', 'Number'), t('label', 'Label'), t('sub', 'Small text')])] },
      { title: 'Photo collage', fields: [t('exploreEyebrow', 'Eyebrow'), title('exploreTitle', 'Title'), ta('exploreText', 'Text (mobile view)'), list('explorePills', 'Pills', [t('value', 'Value'), t('label', 'Label')]), imgs('explorePhotos', 'Photos', 'Exactly 6 photos look best.')] },
      { title: 'Company overview', fields: [t('overviewBadge', 'Badge'), title('overviewTitle', 'Title'), rich('overviewText', 'Text')] },
      { title: 'Ports', fields: [t('portsBadge', 'Ports badge'), title('portsTitle', 'Ports title')] },
      { title: 'Call to action', fields: [t('ctaBadge', 'Badge'), title('ctaTitle', 'Title'), img('ctaImage', 'Background image')] },
    ],
  },
  {
    key: 'about', title: 'About Page', path: '/about', description: 'Company story, photo collage, behind-the-scenes mosaic and core values.',
    groups: [
      { title: 'Hero', fields: [t('heroBadge', 'Badge'), title('heroTitle', 'Title'), ta('heroText', 'Intro text'), strs('heroPills', 'Quick-fact pills'), imgs('collagePhotos', 'Collage photos', '5 photos: large, portrait, small, small, round.')] },
      { title: 'Our story', fields: [t('storyBadge', 'Badge'), t('storyYear', 'Year'), title('storyTitle', 'Title'), rich('storyText', 'Story'), t('todayText', '“Today” line'), img('storyPhoto', 'Photo')] },
      { title: 'Behind the scenes', fields: [t('mosaicBadge', 'Badge'), title('mosaicTitle', 'Title'), imgs('mosaicPhotos', 'Mosaic photos', 'Shown in rows of 3, 2, 3, 2… (10 photos look best).')] },
      { title: 'Core values', fields: [t('coreBadge', 'Badge'), title('coreTitle', 'Title'), t('coreSubtitle', 'Subtitle'), list('coreValues', 'Values', [t('key', 'Name (e.g. I AM)'), t('value', 'Value (e.g. Integrity)'), ta('desc', 'Description')])] },
    ],
  },
  {
    key: 'services', title: 'Services Page', path: '/services', description: 'Hero, “What Sets Us Apart” and call-to-action. Ports are managed under Ports & Teams.',
    groups: [
      { title: 'Hero', fields: [t('heroEyebrow', 'Eyebrow'), title('heroTitle', 'Title'), ta('heroText', 'Text'), list('heroPills', 'Pills', [t('icon', 'Emoji'), t('label', 'Label')])] },
      { title: 'What sets us apart', fields: [t('whyEyebrow', 'Eyebrow'), t('whyTitle', 'Title'), list('why', 'Cards', [t('icon', 'Emoji'), t('title', 'Title'), ta('desc', 'Description')])] },
      { title: 'Call to action', fields: [t('ctaTitle', 'Title'), ta('ctaText', 'Text'), t('ctaButton', 'Button text')] },
    ],
  },
  {
    key: 'events_page', title: 'Events Page', path: '/events', description: 'Page text and the year-by-year photo gallery. Individual events are managed under Events.',
    groups: [
      { title: 'Hero', fields: [t('heroBadge', 'Badge'), t('heroTitle', 'Title'), ta('heroText', 'Text')] },
      { title: 'Events list', fields: [t('eventsEyebrow', 'Eyebrow'), t('eventsTitle', 'Title'), ta('eventsText', 'Text')] },
      { title: 'Company activities', fields: [t('activitiesTitle', 'Title'), ta('activitiesText', 'Text'), list('activities', 'Activities', [t('title', 'Title'), ta('desc', 'Description')])] },
      { title: 'External participation', fields: [t('externalTitle', 'Title'), ta('externalText', 'Text'), list('externalItems', 'Ways we take part', [t('title', 'Title'), ta('desc', 'Description')], 'Shown as cards. External events (category Expo, Conference, Trade Show or External / Industry) are listed under them.')] },
      { title: 'Photo gallery (scrolling rows)', fields: [t('galleryTitle', 'Title'), ta('galleryText', 'Text'), list('gallery', 'Years', [t('year', 'Year'), { name: 'images', label: 'Photos', type: 'images', folder: 'gallery' }], 'One scrolling row per year, in this order.')] },
      { title: 'Call to action (bottom of page)', fields: [t('ctaEyebrow', 'Eyebrow'), title('ctaTitle', 'Title'), ta('ctaText', 'Text'), t('ctaPrimary', 'Careers button text'), t('ctaSecondary', 'Contact button text')] },
    ],
  },
  {
    key: 'contact', title: 'Contact Page', path: '/contact', description: 'Hero, inquiry form text, locations and contact details.',
    groups: [
      { title: 'Hero & form', fields: [t('heroEyebrow', 'Eyebrow'), title('heroTitle', 'Title'), ta('heroText', 'Text'), t('formTitle', 'Form title'), ta('formText', 'Form text')] },
      { title: 'Sidebar', fields: [list('locations', 'Market locations', [t('name', 'Name'), t('address', 'Address'), ta('hours', 'Hours')]), t('phone', 'Landline'), { name: 'facebookUrl', label: 'Facebook page URL', type: 'url' }, list('responseTimes', 'Response times', [t('label', 'Type'), t('time', 'Time')])] },
    ],
  },
  {
    key: 'careers', title: 'Careers Page', path: '/careers', description: 'Hero, open-positions text, application form text and HR branding. Job openings themselves are managed under Careers.',
    groups: [
      { title: 'Hero', fields: [t('heroEyebrow', 'Eyebrow'), title('heroTitle', 'Title'), ta('heroText', 'Text')] },
      { title: 'Open positions', fields: [t('openingsEyebrow', 'Eyebrow'), title('openingsTitle', 'Title'), ta('openingsText', 'Text'), t('noOpeningsTitle', 'Title when there are no openings'), ta('noOpeningsText', 'Text when there are no openings')] },
      { title: 'Application form', fields: [t('applyEyebrow', 'Eyebrow'), title('applyTitle', 'Title'), ta('applyText', 'Text'), strs('applicationRecipients', 'Send applications to', 'One email per line, e.g. hrd@fishbrokers.net. Every application (with the resume attached) is emailed to all of these addresses. Resumes are not stored on the website.')] },
      { title: 'HR branding', fields: [t('careerTagline', 'Tagline', 'Separate the three parts with |'), strs('whoWeAre', 'Who we are', 'Wrap words in [brackets] to make them bold.'), strs('wantToBe', 'What we want to be', 'Wrap words in [brackets] to make them bold.'), title('promiseTitle', 'Brand promise title'), t('promiseText', 'Brand promise text'), t('hiringTitle', 'Hiring title'), ta('hiringText', 'Hiring text'), list('hiringStats', 'Hiring stats', [t('value', 'Number'), t('label', 'Label')]), ta('hiringCta', 'Closing text'), strs('perks', 'Why work with us (benefits)')] },
    ],
  },
  {
    key: 'seo', title: 'SEO Keywords', path: '/admin/analytics', description: 'The search words you want the website to rank for. Checked in Analytics & SEO.',
    groups: [
      { title: 'Target keywords', fields: [strs('targetKeywords', 'Keywords', 'One search phrase per line, e.g. “bangus supplier”. Analytics & SEO shows whether each one is on the website and how it performs on Google.')] },
    ],
  },
  {
    key: 'legal', title: 'Privacy Policy & Terms', path: '/', description: 'Shown in the footer pop-ups.',
    groups: [
      { title: 'Legal', fields: [t('effectiveDate', 'Effective date'), rich('privacyHtml', 'Privacy Policy'), rich('termsHtml', 'Terms & Conditions')] },
    ],
  },
];

export const sectionByKey = (key: string) => SECTIONS.find((s) => s.key === key);
