import { notFound } from 'next/navigation';
import { findEventBySlug, getEventPath } from '@/lib/events';
import type { BlogPost, EventOffering, PublicSiteBootstrap, VenueSpace } from '@/lib/shared/schemas';

/**
 * Server-side route guards. Anything that is not a published entity must
 * return a real 404 instead of a soft-404 page with duplicate content.
 */
export function requireBlogPost(
  data: PublicSiteBootstrap,
  slug: string,
): BlogPost {
  const post = data.blogs.find((entry) => entry.slug === slug);
  if (!post) notFound();
  return post;
}

export function requireVenueSpace(
  data: PublicSiteBootstrap,
  slug: string,
): VenueSpace {
  const space = data.spaces.find((entry) => entry.slug === slug);
  if (!space) notFound();
  return space;
}

/** Resolves the event for `/events/[slug]` and 404s when no alias matches. */
export function resolveDynamicEvent(
  data: PublicSiteBootstrap,
  slug: string,
): EventOffering {
  const event = findEventBySlug(data.events, slug);
  if (!event) notFound();
  return event;
}

/** Returns the event behind a dedicated occasion landing route, or 404s. */
export function requireDedicatedEvent(
  data: PublicSiteBootstrap,
  slug: string,
): EventOffering {
  const event = findEventBySlug(data.events, slug);
  if (!event) notFound();
  return event;
}

export function getCanonicalEventPath(event: EventOffering): string {
  return getEventPath(event);
}
