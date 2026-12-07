import {
  BlogRepository,
  EventRepository,
  PageRepository,
  VenueRepository,
} from './jsonStore';

export interface MediaUsage {
  label: string;
  path: string;
}

export type MediaUsageMap = Record<string, MediaUsage[]>;

function add(map: MediaUsageMap, id: string | undefined, usage: MediaUsage) {
  if (!id) return;
  const list = map[id] ?? [];
  if (!list.some((entry) => entry.label === usage.label)) list.push(usage);
  map[id] = list;
}

/**
 * Maps every CMS photograph to the public locations that currently use it.
 * Delete/replace flows call this so an in-use photograph is never able to
 * leave a broken slot on the website.
 */
export async function collectMediaUsage(): Promise<MediaUsageMap> {
  const [pages, spaces, events, blogs] = await Promise.all([
    PageRepository.getPages(),
    VenueRepository.listAll(),
    EventRepository.listAll(),
    BlogRepository.listAll(),
  ]);

  const usage: MediaUsageMap = {};

  add(usage, pages.home.heroImageId, { label: 'Homepage hero', path: '/' });
  add(usage, pages.images.galleryHeroImageId, { label: 'Gallery page hero', path: '/gallery' });
  add(usage, pages.images.aboutHeroImageId, { label: 'About page hero', path: '/about' });
  add(usage, pages.images.aboutSecondaryImageId, {
    label: 'About page feature image',
    path: '/about',
  });

  for (const space of spaces) {
    add(usage, space.imageId, { label: `Space card: ${space.name}`, path: '/banquet-spaces' });
    add(usage, space.heroImageId, {
      label: `Space page hero: ${space.name}`,
      path: `/banquet-spaces/${space.slug}`,
    });
  }

  for (const event of events) {
    add(usage, event.imageId, { label: `Event card: ${event.title}`, path: '/events' });
    add(usage, event.heroImageId, {
      label: `Event page hero: ${event.title}`,
      path: event.dedicatedPath || `/events/${event.slug}`,
    });
  }

  for (const post of blogs) {
    add(usage, post.featuredImageId, { label: `Journal card: ${post.title}`, path: '/blog' });
    add(usage, post.heroImageId, {
      label: `Article hero: ${post.title}`,
      path: `/blog/${post.slug}`,
    });
  }

  return usage;
}

export function usageFor(map: MediaUsageMap, id: string): MediaUsage[] {
  return map[id] ?? [];
}

export function describeUsage(usages: MediaUsage[]): string {
  if (usages.length === 0) return '';
  const labels = usages.slice(0, 3).map((u) => u.label).join('; ');
  return usages.length > 3 ? `${labels}; and ${usages.length - 3} more` : labels;
}
