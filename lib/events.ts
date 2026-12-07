import { DEDICATED_EVENT_ROUTES } from '@/config/site';
import type { EventOffering, EventThemeKey } from '@/lib/shared/schemas';

const SLUG_THEME_HINTS: ReadonlyArray<readonly [RegExp, EventThemeKey]> = [
  [/haldi/i, 'haldi'],
  [/mehndi/i, 'mehndi'],
  [/sangeet/i, 'sangeet'],
  [/birthday/i, 'birthday'],
  [/engagement/i, 'engagement'],
  [/reception/i, 'reception'],
  [/anniversary|salgirah|saa?lgirah/i, 'anniversary'],
  [/sagayi|sagaai|ring[-\s]?ceremony|rok[ak]/i, 'engagement'],
  [/get[\s-]?together|kitty/i, 'party'],
  [/baby[-\s]?shower/i, 'baby-shower'],
  [/corporate/i, 'corporate'],
  [/wedding|marriage|shaadi/i, 'wedding'],
];

/** Canonical, crawlable path for a celebration (prefers the dedicated landing route). */
export function getEventPath(event: Pick<EventOffering, 'slug' | 'dedicatedPath'>): string {
  return event.dedicatedPath?.trim() || `/events/${event.slug}`;
}

export function inferEventThemeFromSlug(slug: string): EventThemeKey | undefined {
  return SLUG_THEME_HINTS.find(([pattern]) => pattern.test(slug))?.[1];
}

/**
 * Resolves an event from a dynamic `/events/[slug]` segment, including the
 * legacy aliases that were previously hard-coded on the events page.
 */
export function findEventBySlug(
  events: EventOffering[],
  slug: string,
): EventOffering | undefined {
  const normalized = decodeURIComponent(slug).replace(/^\/+|\/+$/g, '');
  const direct = events.find(
    (event) =>
      event.slug === normalized ||
      event.dedicatedPath === `/${normalized}` ||
      event.dedicatedPath === `/events/${normalized}` ||
      event.dedicatedPath === `/${normalized}/`,
  );
  if (direct) return direct;

  const hintedTheme = inferEventThemeFromSlug(normalized);
  if (!hintedTheme) return undefined;
  return events.find((event) => event.themeKey === hintedTheme);
}

/** Resolves an event from any public pathname (dedicated or dynamic). */
export function findEventByPath(
  events: EventOffering[],
  pathname: string,
): EventOffering | undefined {
  const clean = pathname.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (clean === '/events') return undefined;

  const dedicatedTheme = DEDICATED_EVENT_ROUTES[clean];
  if (dedicatedTheme) {
    return events.find(
      (event) => event.dedicatedPath === clean || event.themeKey === dedicatedTheme,
    );
  }

  if (clean.startsWith('/events/')) {
    return findEventBySlug(events, clean.slice('/events/'.length));
  }

  return undefined;
}