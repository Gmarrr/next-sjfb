export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://fishbrokers.net').replace(/\/$/, '');
export const SITE_NAME = 'St. Joseph Fish Brokerage Inc.';

export type NavLink = { label: string; href: string; title?: string; desc?: string; children?: NavLink[] };

export const NAV_LINKS: NavLink[] = [
  { label: 'Home', href: '/', title: 'St. Joseph Fish Brokerage Inc. – Largest Fish Brokerage in the Philippines' },
  { label: 'About', href: '/about', title: 'About St. Joseph Fish Brokerage Inc. – 40 Years in Philippine Fish Brokerage' },
  { label: 'Services', href: '/services', title: 'Fish Brokerage Services in the Philippines – Seafood Trading & Wholesale' },
  {
    label: 'Newsroom', href: '/events', title: 'Events and news from St. Joseph Fish Brokerage Inc.',
    children: [
      { label: 'Events & Activities', href: '/events', desc: 'Celebrations, team activities and industry events' },
      { label: 'Blogs & News', href: '/blogs', desc: 'Stories and updates from our ports' },
    ],
  },
  { label: 'Contact', href: '/contact', title: 'Contact us at St. Joseph Fish Brokerage Inc. – Contact us Directly' },
];

/** Footer "Explore" list (nav links + pages that aren't in the top bar). */
export const FOOTER_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Events', href: '/events' },
  { label: 'Services', href: '/services' },
  { label: 'Blogs', href: '/blogs' },
  { label: 'Contact', href: '/contact' },
] as const;
