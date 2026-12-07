import type { MetadataRoute } from 'next';
import { KHORABAR_GUIDE } from '@/lib/location-content';
import {
  BlogRepository,
  EventRepository,
  GalleryRepository,
  PageRepository,
  SeoRepository,
  VenueRepository,
} from '@/lib/server/jsonStore';
import type { EventThemeKey, MediaItem } from '@/lib/shared/schemas';
import { languageAlternates, localizedPath, stripLanguagePath } from '@/lib/language';
import { mediaSrc } from '@/lib/shared/media';

export const dynamic = 'force-dynamic';

function xmlEscape(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Dynamic sitemap.xml from published pages and published blog posts
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [seo, blogs, spaces, events, pages, media] = await Promise.all([
    SeoRepository.get(),
    BlogRepository.listPublished(),
    VenueRepository.listPublished(),
    EventRepository.listPublished(),
    PageRepository.getPages(),
    GalleryRepository.listPublished(),
  ]);
  const base = seo.siteUrl.replace(/\/+$/, '');
  // Never advertise URLs that ship a noindex directive: a sitemap entry and a
  // noindex meta tag are contradictory signals for crawlers.
  const noindexRoutes = new Set(
    seo.pages.filter((page) => page.noindex).map((page) => stripLanguagePath(page.path)),
  );
  const lastmod = new Date(pages.updatedAt);

  const imageUrl = (item?: MediaItem): string[] => {
    if (!item) return [];
    const src = mediaSrc(item);
    if (src.startsWith('http://') || src.startsWith('https://')) return [xmlEscape(src)];
    return [xmlEscape(`${base}${src.startsWith('/') ? '' : '/'}${src}`)];
  };
  const mediaById = new Map(media.map((item) => [item.id, item]));
  const eventByTheme = new Map(events.map((event) => [event.themeKey, event]));
  const themeImage = (theme: EventThemeKey): string[] =>
    imageUrl(mediaById.get(eventByTheme.get(theme)?.imageId ?? ''));
  const featuredGallery = media.slice(0, 8).flatMap((item) => imageUrl(item));
  const heroImage = imageUrl(media[0]);
  const eventImages = events.slice(0, 5).flatMap((event) => imageUrl(mediaById.get(event.imageId)));
  const blogImages = blogs.slice(0, 5).flatMap((post) => imageUrl(mediaById.get(post.featuredImageId)));

  type Entry = {
    loc: string;
    lastmod: Date;
    changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
    priority: number;
    images: string[];
  };

  const urls: Entry[] = [
    { loc: `${base}/`, lastmod, changeFrequency: 'weekly', priority: 1.0, images: heroImage },
    {
      loc: `${base}/banquet-spaces`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.9,
      images: spaces.slice(0, 2).flatMap((s) => imageUrl(mediaById.get(s.imageId))),
    },
    {
      loc: `${base}${KHORABAR_GUIDE.path}`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.9,
      images: heroImage,
    },
    {
      loc: `${base}/wedding-venue-in-gorakhpur`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.9,
      images: themeImage('wedding'),
    },
    {
      loc: `${base}/haldi-ceremony-in-gorakhpur`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.9,
      images: themeImage('haldi'),
    },
    {
      loc: `${base}/mehndi-ceremony-in-gorakhpur`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.9,
      images: themeImage('mehndi'),
    },
    {
      loc: `${base}/sangeet-night-in-gorakhpur`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.9,
      images: themeImage('sangeet'),
    },
    {
      loc: `${base}/birthday-party-venue-in-gorakhpur`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.9,
      images: themeImage('birthday'),
    },
    {
      loc: `${base}/anniversary-party-venue-in-gorakhpur`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.9,
      images: themeImage('anniversary'),
    },
    {
      loc: `${base}/sagayi-engagement-venue-in-gorakhpur`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.9,
      images: themeImage('engagement'),
    },
    {
      loc: `${base}/party-hall-in-gorakhpur`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.85,
      images: themeImage('party'),
    },
    {
      loc: `${base}/events`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.8,
      images: eventImages,
    },
    {
      loc: `${base}/gallery`,
      lastmod,
      changeFrequency: 'weekly',
      priority: 0.8,
      images: featuredGallery,
    },
    {
      loc: `${base}/about`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.8,
      images: featuredGallery.slice(0, 2),
    },
    {
      loc: `${base}/facilities`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.8,
      images: featuredGallery.slice(0, 4),
    },
    {
      loc: `${base}/contact`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.8,
      images: heroImage,
    },
    {
      loc: `${base}/book-now`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.8,
      images: heroImage,
    },
    {
      loc: `${base}/blog`,
      lastmod,
      changeFrequency: 'weekly',
      priority: 0.8,
      images: blogImages,
    },
    {
      loc: `${base}/privacy-policy`,
      lastmod,
      changeFrequency: 'yearly',
      priority: 0.4,
      images: [],
    },
    {
      loc: `${base}/terms-and-conditions`,
      lastmod,
      changeFrequency: 'yearly',
      priority: 0.4,
      images: [],
    },
  ];
  if (pages.catering.enabled) {
    urls.push({
      loc: `${base}/catering`,
      lastmod,
      changeFrequency: 'monthly',
      priority: 0.8,
      images: [],
    });
  }
  for (const s of spaces) {
    urls.push({
      loc: `${base}/banquet-spaces/${s.slug}`,
      lastmod: new Date(s.updatedAt),
      changeFrequency: 'monthly',
      priority: 0.9,
      images: imageUrl(mediaById.get(s.imageId)),
    });
  }
  for (const e of events) {
    if (e.dedicatedPath && !urls.some((u) => u.loc === `${base}${e.dedicatedPath}`)) {
      urls.push({
        loc: `${base}${e.dedicatedPath}`,
        lastmod: new Date(e.updatedAt),
        changeFrequency: 'monthly',
        priority: 0.9,
        images: imageUrl(mediaById.get(e.imageId)),
      });
    }
  }
  for (const b of blogs) {
    urls.push({
      loc: `${base}/blog/${b.slug}`,
      lastmod: new Date(b.updatedAt),
      changeFrequency: 'monthly',
      priority: 0.7,
      images: imageUrl(mediaById.get(b.featuredImageId)),
    });
  }

  // Every page is published in English (bare path) and Hindi (/hi/...).
  // Both addresses are listed and cross-referenced with hreflang alternates so
  // search engines index each language under its own canonical URL.
  return urls.flatMap((u) => {
    const route = stripLanguagePath(
      u.loc.startsWith(base) ? u.loc.slice(base.length) || '/' : u.loc,
    );
    if (noindexRoutes.has(route)) return [] as MetadataRoute.Sitemap;
    const alternates = { languages: languageAlternates(base, route) };
    // Mirror the canonical form Next emits for the site root (no trailing slash).
    const englishUrl = route === '/' ? base : `${base}${route}`;
    const shared = {
      lastModified: u.lastmod,
      changeFrequency: u.changeFrequency,
      priority: u.priority,
      alternates,
      ...(u.images.length > 0 ? { images: u.images } : {}),
    };

    return [
      { url: xmlEscape(englishUrl), ...shared },
      { url: xmlEscape(`${base}${localizedPath('hi', route)}`), ...shared },
    ];
  });
}
