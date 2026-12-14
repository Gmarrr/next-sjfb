export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://fishbrokers.net').replace(/\/$/, '');
export const SITE_NAME = 'St. Joseph Fish Brokerage Inc.';

export type NavLink = { label: string; href: string; title?: string; desc?: string; children?: NavLink[] };

export const NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '/', title: 'St. Joseph Fish Brokerage Inc. – Largest Fish Brokerage in the Philippines' },
  { label: 'About', href: '/about', title: 'About St. Joseph Fish Brokerage Inc. – 40 Years in Philippine Fish Brokerage' },
  { label: 'Services', href: '/services', title: 'Fish Brokerage Services in the Philippines – Seafood Trading & Wholesale' },
  { label: 'Events', href: '/events', title: 'Events and activities at St. Joseph Fish Brokerage Inc.' },
  { label: 'Careers', href: '/careers', title: 'Careers at St. Joseph Fish Brokerage Inc. – Open Positions' },
  { label: 'Contact', href: '/contact', title: 'Contact us at St. Joseph Fish Brokerage Inc. – Contact us Directly' },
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
