export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://fishbrokers.net').replace(/\/$/, '');
export const SITE_NAME = 'St. Joseph Fish Brokerage Inc.';

export type NavLink = { label: string; href: string; title?: string; desc?: string; children?: NavLink[] };

// Max 5 top-level items. Hovering (or focusing) an item opens a compact list of that page's key sections.
// "Contact" lives in the header button and the footer.
export const NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '/', title: 'St. Joseph Fish Brokerage Inc. – Largest Fish Brokerage in the Philippines' },
  {
    label: 'About', href: '/about', title: 'About St. Joseph Fish Brokerage Inc. – 40 Years in Philippine Fish Brokerage',
    children: [
      { label: 'Our Story', href: '/about#ourstory-section' },
      { label: 'Behind the Scenes', href: '/about#mosaic-section' },
      { label: 'Core Values', href: '/about#corevalues-section' },
    ],
  },
  {
    label: 'Services', href: '/services', title: 'Fish Brokerage Services in the Philippines – Seafood Trading & Wholesale',
    children: [
      { label: 'Navotas Fish Port', href: '/services?market=navotas#market-tabs' },
      { label: 'Malabon', href: '/services?market=malabon#market-tabs' },
      { label: 'Lucena Fish Port', href: '/services?market=lucena#market-tabs' },
      { label: 'Davao Toril Fish Port', href: '/services?market=davao#market-tabs' },
      { label: 'Why Partner With Us', href: '/services#why' },
    ],
  },
  {
    label: 'Events', href: '/events', title: 'Events and activities at St. Joseph Fish Brokerage Inc.',
    children: [
      { label: 'Upcoming Events', href: '/events#upcoming-events' },
      { label: 'Company Activities', href: '/events#participation' },
      { label: 'Industry Participation', href: '/events#external' },
      { label: 'Photo Gallery', href: '/events#gallery' },
    ],
  },
  {
    label: 'Careers', href: '/careers', title: 'Careers at St. Joseph Fish Brokerage Inc. – Open Positions',
    children: [
      { label: 'Open Positions', href: '/careers#openings' },
      { label: 'Why Work With Us', href: '/careers#why-work' },
      { label: 'Apply Now', href: '/careers#apply' },
      { label: 'Contact Us', href: '/contact' },
    ],
  },
];

/** Footer "Explore" list (nav links + pages that aren't in the top bar). */
export const FOOTER_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Events', href: '/events' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact', href: '/contact' },
] as const;
