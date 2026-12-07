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
 * Canonical production origin for the website. APP_URL or Vercel's production
 * URL overrides the CMS value; this constant is the final fallback.
 */
export function getConfiguredSiteUrl(): string | null {
  const configured =
    process.env.APP_URL?.trim() || process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (!configured) return null;

  const absolute = /^[a-z][a-z\d+.-]*:\/\//i.test(configured)
    ? configured
    : `https://${configured}`;
  return new URL(absolute).origin;
}

export const SITE_URL = getConfiguredSiteUrl() ?? 'https://devpalace.vercel.app';

/** Bare canonical host, used in human-readable copy (privacy, terms). */
export const SITE_HOST = new URL(SITE_URL).host;
