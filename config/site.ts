import type { EventThemeKey } from '@/lib/shared/schemas';

export interface NavItem {
  label: string;
  to: string;
}

/** Primary header navigation, shared by desktop and mobile menus. */
export const NAV_ITEMS: NavItem[] = [
  { label: 'Spaces', to: '/banquet-spaces' },
  { label: 'Events', to: '/events' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

/**
 * Dedicated, indexable landing routes for each celebration theme.
 * These paths are handled by their own `app/<path>/page.tsx` routes; the
 * dynamic `/events/[slug]` route 404s for the same themes so search engines
 * only ever see one URL per occasion. No redirects are used pre-launch.
 */
export const DEDICATED_EVENT_ROUTES: Record<string, EventThemeKey> = {
  '/wedding-venue-in-gorakhpur': 'wedding',
  '/haldi-ceremony-in-gorakhpur': 'haldi',
  '/mehndi-ceremony-in-gorakhpur': 'mehndi',
  '/sangeet-night-in-gorakhpur': 'sangeet',
  '/birthday-party-venue-in-gorakhpur': 'birthday',
  '/anniversary-party-venue-in-gorakhpur': 'anniversary',
  '/sagayi-engagement-venue-in-gorakhpur': 'engagement',
  '/party-hall-in-gorakhpur': 'party',
};

export const CELEBRATION_ROUTE_PATHS: ReadonlySet<string> = new Set(
  Object.keys(DEDICATED_EVENT_ROUTES),
);

export const SITE_LANGUAGE = 'en-IN';
export const SITE_LOCALE_OG = 'en_IN';

/**
 * Canonical production origin for the website. Canonical tags, hreflang
 * alternates, Open Graph URLs, JSON-LD @id values, the sitemap and robots.txt
 * all resolve from the CMS siteUrl; this constant seeds that value and acts
 * as the runtime fallback when the CMS value is missing or unreadable.
 */
export const SITE_URL = 'https://hollahagency.pro';

/** Bare canonical host, used in human-readable copy (privacy, terms). */
export const SITE_HOST = 'hollahagency.pro';
