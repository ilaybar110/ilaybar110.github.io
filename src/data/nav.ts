// Site navigation, shared by the header, footer and 404 page.
// Internal links always end in "/" (astro.config.mjs: trailingSlash 'always').

export interface NavLink {
  href: string;
  label: string;
}

export const homeLink: NavLink = { href: '/', label: 'Home' };
export const privacyLink: NavLink = { href: '/privacy/', label: 'Privacy Policy' };

/** Main navigation (header). Services gets the dropdown on desktop. */
export const mainNav: NavLink[] = [
  { href: '/services/', label: 'Services' },
  { href: '/service-areas/', label: 'Service Areas' },
  { href: '/faq/', label: 'FAQ' },
  { href: '/contact/', label: 'Contact' },
];

/** Footer "Quick links". */
export const footerNav: NavLink[] = [homeLink, ...mainNav, privacyLink];

/** Suggestions on the 404 page. */
export const notFoundNav: NavLink[] = [homeLink, ...mainNav];

/** URL for a service detail page. */
export const serviceHref = (slug: string) => `/services/${slug}/`;
